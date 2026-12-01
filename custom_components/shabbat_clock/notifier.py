"""Sending notifications to the household's phones (spec sections 7 and 13).

Every phone gets its own copy of a question, with action ids that encode the cycle and
the phone (``SHABBAT_CLOCK|HOME|<cycle>|<phone>``). That makes the answerer known
exactly, and a tap on an old notification from a previous week is recognised as stale.

Notifications are never sent while Shabbat is in effect (``quiet_during_shabbat``).
A failure for one phone never stops the others.
"""

from __future__ import annotations

import asyncio
import logging
from dataclasses import dataclass
from datetime import datetime
from typing import TYPE_CHECKING, Any

from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util

from .const import CONF_QUIET_DURING_SHABBAT
from .cycle import CycleRecord, Plan
from .languages import async_phone_language
from .messages import async_get_messages
from .phones import resolve_notify_service

if TYPE_CHECKING:
    from .store import ShabbatStore

_LOGGER = logging.getLogger(__name__)

ACTION_PREFIX = "SHABBAT_CLOCK"
TAG_PLAN = "shabbat_clock_plan"
TAG_LIST = "shabbat_clock_list"
TAG_CONSISTENCY = "shabbat_clock_consistency"
TAG_PREFLIGHT = "shabbat_clock_preflight"
TAG_SUMMARY = "shabbat_clock_summary"
TAG_DEVICE = "shabbat_clock_device"
SEND_TIMEOUT_SECONDS = 15

KIND_HOME = "HOME"
KIND_AWAY = "AWAY"
KIND_SWITCH_HOME = "SWITCHHOME"
KIND_KEEP_AWAY = "KEEPAWAY"


@dataclass(frozen=True)
class ParsedAction:
    """A decoded notification action."""

    kind: str
    cycle_id: str
    phone_id: str


def make_action(kind: str, cycle_id: str, phone_id: str) -> str:
    return "|".join((ACTION_PREFIX, kind, cycle_id, phone_id))


def parse_action(action: str | None) -> ParsedAction | None:
    """Decode an action id, or None if it is not ours."""
    if not action:
        return None
    parts = action.split("|")
    if len(parts) != 4 or parts[0] != ACTION_PREFIX:
        return None
    return ParsedAction(kind=parts[1], cycle_id=parts[2], phone_id=parts[3])


class Notifier:
    """Builds and sends the Shabbat Clock notifications."""

    def __init__(self, hass: HomeAssistant, store: ShabbatStore) -> None:
        self.hass = hass
        self.store = store

    # ------------------------------------------------------------------ helpers
    def receivers(self) -> list[dict[str, Any]]:
        return [p for p in self.store.data["phones"] if p.get("receive_notifications", True)]

    def phone_by_id(self, phone_id: str) -> dict[str, Any] | None:
        return next((p for p in self.store.data["phones"] if p["id"] == phone_id), None)

    def is_quiet(self, cycle: CycleRecord | None, now: datetime | None = None) -> bool:
        """True while Shabbat is in effect and quiet mode is on."""
        if not self.store.settings[CONF_QUIET_DURING_SHABBAT] or cycle is None:
            return False
        return (now or dt_util.utcnow()) >= cycle.entry_at

    async def _messages(self, phone: dict[str, Any]) -> dict[str, Any]:
        language = await async_phone_language(self.hass, self.store, phone)
        return await async_get_messages(self.hass, language)

    @staticmethod
    def _local(moment: datetime) -> str:
        return dt_util.as_local(moment).strftime("%H:%M")

    @staticmethod
    def _plan_label(messages: dict[str, Any], plan: Plan) -> str:
        return messages["plan"][plan.value]

    def _payload(
        self,
        phone: dict[str, Any],
        *,
        tag: str,
        actions: list[tuple[str, str]] | None,
        click: str | None,
    ) -> dict[str, Any]:
        """Platform-specific notification data. Unsupported fields are never sent."""
        data: dict[str, Any] = {"tag": tag}
        channel = phone.get("channel", "mobile_app")
        if channel != "mobile_app":
            return {}
        os_name = (phone.get("os") or "").lower()
        if os_name == "ios":
            data["push"] = {"interruption-level": "time-sensitive"}
        else:  # Android, or unknown: the Android fields are the safe default
            data["ttl"] = 0
            data["priority"] = "high"
        if actions:
            data["actions"] = [{"action": action, "title": title} for action, title in actions]
        if click:
            data["clickAction"] = click
            data["url"] = click
        return data

    async def _send(
        self,
        phone: dict[str, Any],
        *,
        title: str,
        message: str,
        tag: str,
        actions: list[tuple[str, str]] | None = None,
        click: str | None = None,
    ) -> bool:
        """Send to one phone. Returns False (and logs) instead of raising."""
        service = resolve_notify_service(self.hass, phone)
        if service is None:
            self.store.log("notify_failed", phone=phone["id"], reason="service_missing")
            return False
        payload: dict[str, Any] = {"title": title, "message": message}
        data = self._payload(phone, tag=tag, actions=actions, click=click)
        if data:
            payload["data"] = data
        try:
            async with asyncio.timeout(SEND_TIMEOUT_SECONDS):
                await self.hass.services.async_call(
                    "notify", service.split(".", 1)[1], payload, blocking=True
                )
        except Exception as err:
            _LOGGER.warning("Notification to %s failed: %s", phone["id"], err)
            self.store.log("notify_failed", phone=phone["id"], reason=type(err).__name__)
            return False
        return True

    async def _broadcast(self, build) -> int:
        """Run ``build(phone, messages)`` for every receiver, concurrently."""
        phones = self.receivers()

        async def one(phone: dict[str, Any]) -> bool:
            messages = await self._messages(phone)
            kwargs = build(phone, messages)
            return await self._send(phone, **kwargs)

        results = await asyncio.gather(*(one(p) for p in phones))
        return sum(1 for ok in results if ok)

    # ------------------------------------------------------------------ messages
    async def send_question(self, cycle: CycleRecord, *, reminder: bool = False) -> int:
        """Ask every phone "are we home for Shabbat?" with per-phone answer buttons."""

        def build(phone: dict[str, Any], m: dict[str, Any]) -> dict[str, Any]:
            q = m["question"]
            text = q["reminder" if reminder else "message"].format(
                entry=self._local(cycle.entry_at), exit=self._local(cycle.exit_at)
            )
            return {
                "title": q["title"],
                "message": text,
                "tag": TAG_PLAN,
                "actions": [
                    (make_action(KIND_HOME, cycle.cycle_id, phone["id"]), q["home"]),
                    (make_action(KIND_AWAY, cycle.cycle_id, phone["id"]), q["away"]),
                ],
            }

        sent = await self._broadcast(build)
        self.store.log("question_sent", cycle_id=cycle.cycle_id, reminder=reminder, sent=sent)
        return sent

    async def send_answer_update(self, cycle: CycleRecord, plan: Plan, answered_by: str) -> int:
        """Replace the question on every phone with "X answered: Y" (no buttons)."""

        def build(phone: dict[str, Any], m: dict[str, Any]) -> dict[str, Any]:
            return {
                "title": m["answer"]["title"],
                "message": m["answer"]["update"].format(
                    name=answered_by, plan=self._plan_label(m, plan)
                ),
                "tag": TAG_PLAN,
            }

        return await self._broadcast(build)

    async def send_to_phone(self, phone_id: str, key: str, **fmt: Any) -> bool:
        """Send a short message from the ``answer`` group to one phone (stale / already)."""
        phone = self.phone_by_id(phone_id)
        if phone is None:
            return False
        m = await self._messages(phone)
        plan = fmt.pop("plan", None)
        text = m["answer"][key].format(plan=self._plan_label(m, plan) if plan else "", **fmt)
        return await self._send(phone, title=m["answer"]["title"], message=text, tag=TAG_PLAN)

    async def send_auto_decision(self, cycle: CycleRecord, plan: Plan) -> int:
        """Tell everyone the plan was decided automatically, with correction buttons."""

        def build(phone: dict[str, Any], m: dict[str, Any]) -> dict[str, Any]:
            d = m["decision"]
            return {
                "title": d["title"],
                "message": d["auto"].format(plan=self._plan_label(m, plan)),
                "tag": TAG_PLAN,
                "actions": [
                    (make_action(KIND_HOME, cycle.cycle_id, phone["id"]), d["to_home"]),
                    (make_action(KIND_AWAY, cycle.cycle_id, phone["id"]), d["to_away"]),
                ],
            }

        return await self._broadcast(build)

    async def send_consistency_question(self, cycle: CycleRecord, home_name: str) -> int:
        """You marked away but someone is home: offer to switch to home."""

        def build(phone: dict[str, Any], m: dict[str, Any]) -> dict[str, Any]:
            c = m["consistency"]
            return {
                "title": c["title"],
                "message": c["message"].format(name=home_name),
                "tag": TAG_CONSISTENCY,
                "actions": [
                    (make_action(KIND_SWITCH_HOME, cycle.cycle_id, phone["id"]), c["switch"]),
                    (make_action(KIND_KEEP_AWAY, cycle.cycle_id, phone["id"]), c["keep"]),
                ],
            }

        return await self._broadcast(build)

    async def send_consistency_switched(self, home_name: str) -> int:
        def build(phone: dict[str, Any], m: dict[str, Any]) -> dict[str, Any]:
            c = m["consistency"]
            return {
                "title": c["title"],
                "message": c["switched"].format(name=home_name),
                "tag": TAG_CONSISTENCY,
            }

        return await self._broadcast(build)

    async def send_preflight(self, problems: list[dict[str, str]]) -> int:
        """Tell everyone what to check before Shabbat (only called when there is something)."""

        def build(phone: dict[str, Any], m: dict[str, Any]) -> dict[str, Any]:
            codes = m["preflight"]["codes"]
            lines = [
                "• " + codes.get(p["code"], p["code"]).format(detail=p["detail"])
                for p in problems
                if p["severity"] != "info"
            ]
            return {
                "title": m["preflight"]["title"],
                "message": m["preflight"]["message"].format(items="\n".join(lines)),
                "tag": TAG_PREFLIGHT,
            }

        return await self._broadcast(build)

    async def send_device_alert(self, kind: str, name: str, detail: str) -> int:
        """A device needs attention (an action before entry failed, or a safety action failed)."""

        def build(phone: dict[str, Any], m: dict[str, Any]) -> dict[str, Any]:
            texts = m["device"]
            return {
                "title": texts["title"],
                "message": texts[kind].format(name=name, detail=detail),
                "tag": f"{TAG_DEVICE}_{kind}_{name}",
            }

        return await self._broadcast(build)

    async def send_summary(self, cycle: CycleRecord) -> int:
        """One message when Shabbat ends: what was done and what could not be."""

        def build(phone: dict[str, Any], m: dict[str, Any]) -> dict[str, Any]:
            s = m["summary"]
            if self.store.settings["dry_run"]:
                text = s["dry_run"]
            elif cycle.failures:
                text = s["failed"].format(
                    count=cycle.actions_done, items=", ".join(dict.fromkeys(cycle.failures))
                )
            else:
                text = s["ok"].format(count=cycle.actions_done)
            return {"title": s["title"], "message": text, "tag": TAG_SUMMARY}

        return await self._broadcast(build)

    async def send_checklist(self, remaining: list[str], click: str | None = None) -> int:
        """Send (or refresh, same tag) the list of what is still to do."""

        def build(phone: dict[str, Any], m: dict[str, Any]) -> dict[str, Any]:
            c = m["checklist"]
            if remaining:
                body = c["message"].format(
                    count=len(remaining), items="\n".join(f"• {item}" for item in remaining)
                )
            else:
                body = c["done"]
            return {"title": c["title"], "message": body, "tag": TAG_LIST, "click": click}

        return await self._broadcast(build)
