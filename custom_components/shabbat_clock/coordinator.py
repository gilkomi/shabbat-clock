"""The coordinator: owns the cycle, evaluates the phase and publishes it.

It is deliberately small. All decisions live in the pure modules (``cycle``,
``presence``, ``dial``); this class wires them to Home Assistant state, timers and
the event bus. State is *evaluated* from the latched cycle record, never inferred
from "the sensor changed right now", which is what broke the old automation.
"""

from __future__ import annotations

import asyncio
import logging
from datetime import datetime, timedelta
from typing import TYPE_CHECKING, Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import CALLBACK_TYPE, Event, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.event import (
    EventStateChangedData,
    async_track_point_in_utc_time,
    async_track_state_change_event,
    async_track_time_interval,
)
from homeassistant.util import dt as dt_util

from .actuator import Actuator
from .circuit_engine import CircuitEngine
from .const import (
    AWAY_ON_DECISION,
    CONF_ASK_HOURS_BEFORE,
    CONF_AWAY_CONFIRM_MINUTES,
    CONF_AWAY_TIMING,
    CONF_CHECKLIST_MINUTES_BEFORE,
    CONF_ENTRY_FAILURE_ALERT,
    CONF_ENTRY_OFFSET_MIN,
    CONF_EXIT_OFFSET_MIN,
    CONF_NO_ANSWER_POLICY,
    CONF_PREFLIGHT_MINUTES_BEFORE,
    CONF_RESET_CHECKLIST_ON_EXIT,
    CONF_RESTART_POLICY,
    DOMAIN,
    EVENT_ENTERED,
    EVENT_EXITED,
    EVENT_PLAN_CHANGED,
    JC_KEY_CANDLE_LIGHTING,
    JC_KEY_HAVDALAH,
    JC_KEY_ISSUR_MELACHA,
    JC_PLATFORM,
    LATCH_LEAD_HOURS,
    POLICY_SAFE,
    WATCHDOG_INTERVAL_SECONDS,
)
from .cycle import (
    CycleRecord,
    Evaluation,
    Phase,
    Plan,
    PlanSource,
    build_cycle,
    evaluate,
    extend_cycle,
)
from .device_engine import DeviceEngine
from .melody import MelodyScheduler
from .notifier import (
    KIND_AWAY,
    KIND_HOME,
    KIND_KEEP_AWAY,
    KIND_SWITCH_HOME,
    Notifier,
    parse_action,
)
from .phones import evaluate_phone, resolve_notify_service
from .preflight import run_preflight
from .presence import Household, PhonePresence, decide_without_answer, household_presence
from .rehearsal import (
    DEFAULT_MAX_COMMANDS,
    LEAD_TIME_HOURS,
    RESTRICTED_DOMAINS_NEVER_LIVE,
    Rehearsal,
    restore,
    snapshot,
)
from .suspend import Suspender

if TYPE_CHECKING:
    from .store import ShabbatStore

_LOGGER = logging.getLogger(__name__)

ACTIVE_PHASES = frozenset({Phase.ACTIVE, Phase.WAITING_EXIT})
MAX_EVALUATION_PASSES = 4
# The calendar may blink; only a lasting outage deserves a repair issue.
CALENDAR_OUTAGE_GRACE = timedelta(minutes=30)
ISSUE_CALENDAR_ENTITIES = "calendar_entities_missing"
ISSUE_CALENDAR_UNAVAILABLE = "calendar_unavailable"
ISSUE_PHONE_MISSING_PREFIX = "phone_missing_"
ISSUE_DRY_RUN = "dry_run_before_shabbat"
ISSUE_ROOMS_MISSING = "rooms_missing"
DRY_RUN_WARNING_BEFORE = timedelta(hours=24)


class ShabbatCoordinator:
    """Runs the Shabbat cycle for one config entry."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry, store: ShabbatStore) -> None:
        self.hass = hass
        self.entry = entry
        self.store = store
        self.cycle: CycleRecord | None = None
        self.phase: Phase = Phase.IDLE
        self.household: Household = Household.UNKNOWN
        self.phone_presence: dict[str, PhonePresence] = {}
        self._listeners: list[CALLBACK_TYPE] = []
        self._unsubs: list[CALLBACK_TYPE] = []
        self._point_unsub: CALLBACK_TYPE | None = None
        self._jc_entities: dict[str, str] = {}
        self._lock = asyncio.Lock()
        self._calendar_down_since: datetime | None = None
        self._unavailable_phones: set[str] = set()
        self._phone_issues: set[str] = set()
        self.notifier = Notifier(hass, store)
        self.actuator = Actuator(hass, store)
        self.engine = CircuitEngine(hass, store, self.actuator)
        self.engine.set_change_callback(self._on_zones_changed)
        self.devices = DeviceEngine(hass, store, self.actuator)
        self.melody = MelodyScheduler(hass, store)
        self.devices.set_change_callback(self._on_zones_changed)
        self.suspender = Suspender(hass, store)
        self._restoring = False
        self._restored = False
        self._engine_entered = False
        self._device_actions_running = False
        self.panel_paths: list[str] = []

    # ------------------------------------------------------------------ lifecycle
    async def async_start(self) -> None:
        """Restore state, subscribe to inputs and run the first evaluation."""
        stored = self.store.data.get("cycle")
        if stored:
            try:
                self.cycle = CycleRecord.from_dict(stored)
            except (KeyError, ValueError):
                _LOGGER.warning("Discarding unreadable stored cycle")
                self.cycle = None
            else:
                # Resume where we were: no second "entered" event, no second entry pass.
                self.phase = Phase(self.cycle.last_phase)
                self._restored = True
                if self.cycle.test:
                    self.actuator.rehearsal = Rehearsal.from_record(self.cycle.test)
        self._resolve_calendar_entities()
        self._subscribe()
        self._unsubs.append(
            self.hass.bus.async_listen("mobile_app_notification_action", self._on_action_event)
        )
        await self.async_refresh()

    @callback
    def async_stop(self) -> None:
        """Cancel every timer and listener (nothing may outlive the entry)."""
        for unsub in self._unsubs:
            unsub()
        self._unsubs.clear()
        if self._point_unsub:
            self._point_unsub()
            self._point_unsub = None
        self._listeners.clear()

    @callback
    def async_add_listener(self, update: CALLBACK_TYPE) -> CALLBACK_TYPE:
        """Register a callback invoked whenever published state changes."""
        self._listeners.append(update)

        @callback
        def remove() -> None:
            if update in self._listeners:
                self._listeners.remove(update)

        return remove

    @callback
    def _publish(self) -> None:
        for update in list(self._listeners):
            update()

    # ------------------------------------------------------------------ inputs
    def _resolve_calendar_entities(self) -> None:
        """Find the Jewish Calendar entities by translation key, not by name."""
        registry = er.async_get(self.hass)
        wanted = {JC_KEY_CANDLE_LIGHTING, JC_KEY_HAVDALAH, JC_KEY_ISSUR_MELACHA}
        found: dict[str, str] = {}
        for entity in registry.entities.values():
            if entity.platform == JC_PLATFORM and entity.translation_key in wanted:
                found[entity.translation_key] = entity.entity_id
        missing = wanted - set(found)
        if missing:
            _LOGGER.warning("Jewish Calendar entities not found: %s", sorted(missing))
        self._jc_entities = found

    def _subscribe(self) -> None:
        watched = list(self._jc_entities.values())
        for phone in self.store.data["phones"]:
            watched.extend(phone.get("extra_presence_entities", []))
            if phone.get("device_tracker"):
                watched.append(phone["device_tracker"])
        if watched:
            self._unsubs.append(
                async_track_state_change_event(self.hass, watched, self._on_state_changed)
            )
        self._unsubs.append(
            async_track_time_interval(
                self.hass, self._on_tick, timedelta(seconds=WATCHDOG_INTERVAL_SECONDS)
            )
        )

    @callback
    def _on_state_changed(self, event: Event[EventStateChangedData]) -> None:
        self.entry.async_create_background_task(
            self.hass, self.async_refresh(), "shabbat_clock_state_refresh"
        )

    async def _on_tick(self, now: datetime) -> None:
        await self.async_refresh()

    @callback
    def _on_point(self, now: datetime) -> None:
        self._point_unsub = None
        self.entry.async_create_background_task(
            self.hass, self.async_refresh(), "shabbat_clock_point_refresh"
        )

    def _calendar_datetime(self, key: str) -> datetime | None:
        entity_id = self._jc_entities.get(key)
        state = self.hass.states.get(entity_id) if entity_id else None
        if state is None or state.state in ("unknown", "unavailable"):
            return None
        parsed = dt_util.parse_datetime(state.state)
        if parsed is None:
            return None
        return parsed if parsed.tzinfo else parsed.replace(tzinfo=dt_util.get_default_time_zone())

    def _issur_melacha(self) -> bool | None:
        entity_id = self._jc_entities.get(JC_KEY_ISSUR_MELACHA)
        state = self.hass.states.get(entity_id) if entity_id else None
        if state is None or state.state not in ("on", "off"):
            return None
        return state.state == "on"

    # ------------------------------------------------------------------ evaluation
    async def async_refresh(self, now: datetime | None = None) -> None:
        """Re-evaluate everything. Safe to call at any time and as often as needed."""
        async with self._lock:
            now = now or dt_util.utcnow()
            settings = self.store.settings
            if len(self._jc_entities) < 3:
                self._resolve_calendar_entities()  # may have been enabled since last time
            try:
                self._update_presence(now, settings)
                self._check_health(now)
                self._retry_pending_checklist_reset()
                self._ensure_cycle(now, settings)
                if self.cycle is not None:
                    self._advance(now, settings)
                self._manage_suspended_automations()
                self._maybe_run_device_actions(now)
                self.melody.sync(self.cycle)
                if self.melody.jobs:
                    self._spawn(self.melody.run_due(now), "melody")
            except Exception as err:  # one bad pass must not block the next one
                _LOGGER.exception("Shabbat Clock evaluation failed")
                self.store.log("refresh_error", error=type(err).__name__)
            self._schedule_next_boundary(now, settings)
            self._publish()

    def _update_presence(self, now: datetime, settings: dict[str, Any]) -> None:
        confirm = int(settings[CONF_AWAY_CONFIRM_MINUTES])
        states: dict[str, PhonePresence] = {}
        for phone in self.store.data["phones"]:
            if phone.get("counts_for_presence", True):
                states[phone["id"]] = evaluate_phone(
                    self.hass, phone, now=now, away_confirm_minutes=confirm
                )
        self.phone_presence = states
        self.household = household_presence(states.values())
        self._log_unavailable_phones()

    def _log_unavailable_phones(self) -> None:
        """Record (once) when a phone's tracker stops reporting, and when it returns."""
        for phone in self.store.data["phones"]:
            tracker = (
                self.hass.states.get(phone["device_tracker"])
                if phone.get("device_tracker")
                else None
            )
            down = tracker is None or tracker.state in ("unavailable", "unknown")
            pid = phone["id"]
            if down and pid not in self._unavailable_phones:
                self._unavailable_phones.add(pid)
                self.store.log("phone_unavailable", phone=pid)
            elif not down and pid in self._unavailable_phones:
                self._unavailable_phones.discard(pid)
                self.store.log("phone_recovered", phone=pid)

    # ------------------------------------------------------------------ health
    def _check_health(self, now: datetime) -> None:
        """Raise (and clear) Repairs issues for things the user must fix."""
        missing_entities = len(self._jc_entities) < 3
        self._set_issue(ISSUE_CALENDAR_ENTITIES, missing_entities, ir.IssueSeverity.ERROR)

        # A lasting outage of the calendar values, not a blink.
        values_ok = (
            self._calendar_datetime(JC_KEY_CANDLE_LIGHTING) is not None
            and self._calendar_datetime(JC_KEY_HAVDALAH) is not None
            and self._issur_melacha() is not None
        )
        if values_ok or missing_entities:
            self._calendar_down_since = None
            self._set_issue(ISSUE_CALENDAR_UNAVAILABLE, False, ir.IssueSeverity.WARNING)
        else:
            if self._calendar_down_since is None:
                self._calendar_down_since = now
            long_outage = now - self._calendar_down_since >= CALENDAR_OUTAGE_GRACE
            self._set_issue(ISSUE_CALENDAR_UNAVAILABLE, long_outage, ir.IssueSeverity.WARNING)

        self._check_phones()
        self._check_configuration(now)

    def _check_configuration(self, now: datetime) -> None:
        """Things in the configuration that will not work on the coming Shabbat."""
        soon = (
            self.cycle is not None
            and self.cycle.entry_at - DRY_RUN_WARNING_BEFORE <= now < self.cycle.exit_at
        )
        self._set_issue(
            ISSUE_DRY_RUN,
            bool(self.store.settings["dry_run"]) and soon,
            ir.IssueSeverity.WARNING,
        )
        stale = self.engine.stale_rooms()
        if stale:
            ir.async_create_issue(
                self.hass,
                DOMAIN,
                ISSUE_ROOMS_MISSING,
                is_fixable=False,
                severity=ir.IssueSeverity.WARNING,
                translation_key=ISSUE_ROOMS_MISSING,
                translation_placeholders={"rooms": ", ".join(stale)},
            )
        else:
            ir.async_delete_issue(self.hass, DOMAIN, ISSUE_ROOMS_MISSING)

    def _check_phones(self) -> None:
        """A phone whose notify service can no longer be found gets a Repairs issue."""
        current: set[str] = set()
        for phone in self.store.data["phones"]:
            if not phone.get("receive_notifications", True):
                continue
            if phone.get("channel", "mobile_app") != "mobile_app":
                continue
            before = phone.get("notify")
            resolved = resolve_notify_service(self.hass, phone)
            if resolved is not None and resolved != before:
                self.store.log("phone_notify_updated", phone=phone["id"], notify=resolved)
                self.store.schedule_save()
            if resolved is None:
                current.add(phone["id"])
                ir.async_create_issue(
                    self.hass,
                    DOMAIN,
                    f"{ISSUE_PHONE_MISSING_PREFIX}{phone['id']}",
                    is_fixable=False,
                    severity=ir.IssueSeverity.WARNING,
                    translation_key="phone_missing",
                    translation_placeholders={"name": phone.get("name", phone["id"])},
                )
        for gone in self._phone_issues - current:
            ir.async_delete_issue(self.hass, DOMAIN, f"{ISSUE_PHONE_MISSING_PREFIX}{gone}")
        self._phone_issues = current

    def _set_issue(self, issue_id: str, active: bool, severity: ir.IssueSeverity) -> None:
        if active:
            ir.async_create_issue(
                self.hass,
                DOMAIN,
                issue_id,
                is_fixable=False,
                severity=severity,
                translation_key=issue_id,
            )
        else:
            ir.async_delete_issue(self.hass, DOMAIN, issue_id)

    # ------------------------------------------------------------------ settings API
    async def async_update_settings(
        self, changes: dict[str, Any], *, expected_revision: int | None = None
    ) -> int:
        """Change settings (validated, revision checked) and re-evaluate.

        Offsets also move the entry / exit of a cycle that is already latched.
        """
        revision = self.store.update_settings(changes, expected_revision=expected_revision)
        self.store.log("settings", changes=sorted(changes))
        if CONF_ENTRY_OFFSET_MIN in changes or CONF_EXIT_OFFSET_MIN in changes:
            self._apply_offsets()
        await self.async_refresh()
        return revision

    def _apply_offsets(self) -> None:
        """Recompute entry / exit of the current cycle from its latched calendar times."""
        if self.cycle is None:
            return
        settings = self.store.settings
        entry_at = self.cycle.entry_at
        if self.phase not in ACTIVE_PHASES:
            entry_at = self.cycle.candle_lighting + timedelta(
                minutes=int(settings[CONF_ENTRY_OFFSET_MIN])
            )
        exit_at = self.cycle.havdalah + timedelta(minutes=int(settings[CONF_EXIT_OFFSET_MIN]))
        if exit_at <= entry_at:
            return  # an impossible combination is ignored; the old times stay
        self.cycle.entry_at = entry_at
        self.cycle.exit_at = exit_at
        self._save_cycle()

    def _ensure_cycle(self, now: datetime, settings: dict[str, Any]) -> None:
        """Latch a new cycle shortly before it starts (or immediately if already inside)."""
        if self.cycle is not None:
            return
        candle = self._calendar_datetime(JC_KEY_CANDLE_LIGHTING)
        havdalah = self._calendar_datetime(JC_KEY_HAVDALAH)
        if candle is None or havdalah is None:
            return
        try:
            cycle = build_cycle(
                candle,
                havdalah,
                entry_offset_min=int(settings[CONF_ENTRY_OFFSET_MIN]),
                exit_offset_min=int(settings[CONF_EXIT_OFFSET_MIN]),
                tz=dt_util.get_default_time_zone(),
            )
        except ValueError:
            return
        if cycle.exit_at <= now or cycle.cycle_id == self.store.data.get("last_finished_cycle"):
            return
        if now < cycle.entry_at - timedelta(hours=LATCH_LEAD_HOURS):
            return

        cycle.skips = dict(self.store.data.get("pending_skips", {}))
        self.store.data["pending_skips"] = {}  # moved into the cycle: one place from now on
        preset = self.store.data.get("preset_plan")
        if preset in (Plan.HOME, Plan.AWAY):
            cycle.plan = Plan(preset)
            cycle.plan_source = PlanSource.MANUAL
            self.store.log("plan", old="unknown", new=preset, source="preset", by=None)
            self._notify_preset_applied(cycle, preset)
        self.cycle = cycle
        self.store.data["preset_plan"] = None
        self._save_cycle()
        self.store.log(
            "cycle_started", cycle_id=cycle.cycle_id, entry_at=cycle.entry_at.isoformat()
        )

    def _notify_preset_applied(self, cycle: CycleRecord, preset: str) -> None:
        """Tell the household that a plan saved ahead replaces the question."""
        try:
            from homeassistant.components import persistent_notification

            persistent_notification.async_create(
                self.hass,
                f"A plan saved ahead ({preset}) was applied to {cycle.cycle_id}, "
                "so the home/away question will not be sent.",
                title="Shabbat Clock",
                notification_id="shabbat_clock_preset_applied",
            )
        except Exception:
            _LOGGER.debug("Could not show the preset notice", exc_info=True)

    def _advance(self, now: datetime, settings: dict[str, Any]) -> None:
        """Run the pure evaluation and act on its verdict (decide, extend, finish)."""
        assert self.cycle is not None
        self._consistency_check(now, settings)
        evaluation: Evaluation | None = None
        for _ in range(MAX_EVALUATION_PASSES):
            evaluation = evaluate(
                self.cycle,
                now,
                issur_melacha=False if self.cycle.test else self._issur_melacha(),
                ask_hours_before=float(settings[CONF_ASK_HOURS_BEFORE]),
                checklist_minutes_before=int(settings[CONF_CHECKLIST_MINUTES_BEFORE]),
            )
            if evaluation.finished:
                self._finish(now)
                return
            if evaluation.decision_due and self.cycle.plan is Plan.UNKNOWN:
                self._decide_by_policy(settings)
                continue
            break

        assert evaluation is not None
        if evaluation.extend:
            self._try_extend(settings)
        if evaluation.ask_due:
            # Recording the moment first makes sure the question goes out once per cycle.
            self.cycle.asked_at = now
            self._save_cycle()
            self._spawn(self.notifier.send_question(self.cycle), "question")
        elif self._reminder_due(now, settings):
            self.cycle.reminded_at = now
            self._save_cycle()
            self._spawn(self.notifier.send_question(self.cycle, reminder=True), "reminder")
        self._set_phase(evaluation.phase)
        self._maybe_preflight(now, settings)
        self._run_engine(now, settings)

    def _manage_suspended_automations(self) -> None:
        """Give automations back as soon as Shabbat is not in effect any more.

        Covers a restart after the exit, and an exit that happened while we were down.
        """
        if not self.suspender.suspended or self._restoring:
            return
        if self.cycle is not None and self.phase in ACTIVE_PHASES:
            return
        self._restoring = True

        async def restore() -> None:
            try:
                await self.suspender.restore()
            finally:
                self._restoring = False

        self._spawn(restore(), "restore_automations")

    # ------------------------------------------------------------------ pre-flight
    def run_preflight(self) -> dict[str, Any]:
        """Run the check now (also used by the service and the settings page)."""
        return run_preflight(self)

    def _maybe_preflight(self, now: datetime, settings: dict[str, Any]) -> None:
        """Once per cycle, shortly before Shabbat, and only bother people about problems."""
        cycle = self.cycle
        if cycle is None or cycle.preflight_done or now >= cycle.entry_at:
            return
        due = cycle.entry_at - timedelta(minutes=int(settings[CONF_PREFLIGHT_MINUTES_BEFORE]))
        if now < due:
            return
        cycle.preflight_done = True
        self._save_cycle()
        report = self.run_preflight()
        problems = [p for p in report["problems"] if p["severity"] != "info"]
        if problems:
            self._spawn(self.notifier.send_preflight(problems), "preflight")

    def _run_engine(self, now: datetime, settings: dict[str, Any]) -> None:
        """Drive the zones while Shabbat is on and the household is home."""
        cycle = self.cycle
        restored, self._restored = self._restored, False
        if cycle is not None and self.phase is Phase.WAITING_EXIT:
            self._engine_entered = False
            if not cycle.away_executed:
                cycle.away_executed = True  # claimed now, so a second pass cannot repeat it
                self._save_cycle()
                self._spawn(self._away_all(cycle, "entry"), "away_entry")
            else:
                self._spawn(self.engine.retry_pending(cycle, now), "zones_retry")
                self._spawn(self.devices.retry_pending(cycle, now), "devices_retry")
            return
        if cycle is None or self.phase is not Phase.ACTIVE:
            self._engine_entered = False
            return
        if self._engine_entered:
            self._engine_entered = False
            self._spawn(self._entry_pass(cycle, now), "entry_pass")
        elif restored:
            if settings[CONF_RESTART_POLICY] == "reapply":
                self._spawn(self.engine.reapply(cycle, now), "zones_reapply")
                self._spawn(self.devices.reapply(cycle, now), "devices_reapply")
            else:
                self.engine.adopt_current_state(cycle, now)
                self.devices.adopt_current_state(cycle, now)
        else:
            self._spawn(self.engine.tick(cycle, now), "zones_tick")
            self._spawn(self.devices.tick(cycle, now), "devices_tick")

    def _reminder_due(self, now: datetime, settings: dict[str, Any]) -> bool:
        """One reminder, half way between the question and the decision point."""
        cycle = self.cycle
        if cycle is None or cycle.plan is not Plan.UNKNOWN:
            return False
        if cycle.asked_at is None or cycle.reminded_at is not None:
            return False
        decide_at = cycle.entry_at - timedelta(minutes=int(settings[CONF_CHECKLIST_MINUTES_BEFORE]))
        midpoint = cycle.asked_at + (decide_at - cycle.asked_at) / 2
        return midpoint <= now < decide_at

    def _decide_by_policy(self, settings: dict[str, Any]) -> None:
        assert self.cycle is not None
        policy = settings[CONF_NO_ANSWER_POLICY]
        plan = decide_without_answer(policy, self.household)
        source = PlanSource.AUTO_PRESENCE if policy == POLICY_SAFE else PlanSource.POLICY
        if self._apply_plan(plan, source, None) and not self.notifier.is_quiet(self.cycle):
            self._spawn(self.notifier.send_auto_decision(self.cycle, plan), "auto_decision")

    # ------------------------------------------------------------------ consistency (7.6)
    def _home_phone_name(self) -> str:
        for phone in self.store.data["phones"]:
            if self.phone_presence.get(phone["id"]) is PhonePresence.HOME:
                return str(phone.get("name", phone["id"]))
        return ""

    def _consistency_check(self, now: datetime, settings: dict[str, Any]) -> None:
        """Before Shabbat: "away" while a phone is positively home resolves to home."""
        cycle = self.cycle
        if cycle is None or cycle.plan is not Plan.AWAY or self.household is not Household.HOME:
            return
        name = self._home_phone_name()
        if now >= cycle.entry_at:
            if not cycle.consistency_resolved and self.phase not in ACTIVE_PHASES:
                cycle.consistency_resolved = True
                self._apply_plan(Plan.HOME, PlanSource.AUTO_PRESENCE, None)
                self.store.log("consistency_switched_at_entry", phone=name)
            return
        decide_at = cycle.entry_at - timedelta(minutes=int(settings[CONF_CHECKLIST_MINUTES_BEFORE]))
        if now < decide_at or cycle.consistency_asked_at is not None:
            return
        cycle.consistency_asked_at = now
        if cycle.plan_source in (PlanSource.AUTO_PRESENCE, PlanSource.POLICY):
            cycle.consistency_resolved = True
            self._apply_plan(Plan.HOME, PlanSource.AUTO_PRESENCE, None)
            self._spawn(self.notifier.send_consistency_switched(name), "consistency_switched")
        else:
            self._save_cycle()
            self._spawn(self.notifier.send_consistency_question(cycle, name), "consistency")

    # ------------------------------------------------------------------ notification actions
    def _spawn(self, coro: Any, name: str) -> None:
        """Run a notification coroutine in the background; it must never break the cycle."""
        self.entry.async_create_background_task(self.hass, coro, f"shabbat_clock_{name}")

    @callback
    def _on_action_event(self, event: Event) -> None:
        parsed = parse_action(event.data.get("action"))
        if parsed is not None:
            self._spawn(self._handle_action(parsed), "action")

    async def _handle_action(self, parsed: Any) -> None:
        phone = self.notifier.phone_by_id(parsed.phone_id)
        name = str(phone.get("name", parsed.phone_id)) if phone else parsed.phone_id
        cycle = self.cycle
        if cycle is None or parsed.cycle_id != cycle.cycle_id:
            await self.notifier.send_to_phone(parsed.phone_id, "stale")
            return

        if parsed.kind in (KIND_HOME, KIND_AWAY):
            plan = Plan.HOME if parsed.kind == KIND_HOME else Plan.AWAY
            try:
                changed = await self.async_set_plan(plan, source=PlanSource.ANSWER, by=name)
            except HomeAssistantError:
                await self.notifier.send_to_phone(parsed.phone_id, "stale")
                return
            if changed:
                await self.notifier.send_answer_update(cycle, plan, name)
            else:
                await self.notifier.send_to_phone(
                    parsed.phone_id, "already", name=cycle.answered_by or "", plan=cycle.plan
                )
        elif parsed.kind == KIND_SWITCH_HOME:
            try:
                await self.async_set_plan(Plan.HOME, source=PlanSource.ANSWER, by=name, force=True)
            except HomeAssistantError:
                return
            cycle.consistency_resolved = True
            self._save_cycle()
            await self.notifier.send_consistency_switched(self._home_phone_name())
        elif parsed.kind == KIND_KEEP_AWAY:
            cycle.consistency_resolved = True
            self._save_cycle()
            self.store.log("consistency_kept_away", by=name)

    def _try_extend(self, settings: dict[str, Any]) -> None:
        """Move ``exit_at`` forward when the calendar reports a later havdalah."""
        assert self.cycle is not None
        havdalah = self._calendar_datetime(JC_KEY_HAVDALAH)
        if havdalah is None:
            return
        try:
            extended = extend_cycle(
                self.cycle, havdalah, exit_offset_min=int(settings[CONF_EXIT_OFFSET_MIN])
            )
        except ValueError:
            return  # the sensor does not know a later end; we simply hold until it ends
        self.cycle = extended
        self._save_cycle()
        self.store.log(
            "cycle_extended", cycle_id=extended.cycle_id, exit_at=extended.exit_at.isoformat()
        )

    def _finish(self, now: datetime) -> None:
        assert self.cycle is not None
        cycle = self.cycle
        if cycle.test is not None:
            was_active = self.phase is Phase.ACTIVE
            self.store.log("cycle_finished", cycle_id=cycle.cycle_id, test=True)
            self.cycle = None
            self.store.data["cycle"] = None
            self.store.schedule_save()
            self.phase = Phase.IDLE
            self._spawn(self._close_test(cycle, was_active), "test_close")
            return
        self.store.log("cycle_finished", cycle_id=cycle.cycle_id)
        self.store.data["last_finished_cycle"] = cycle.cycle_id
        self.store.data["pending_skips"] = {}
        self.cycle = None
        self.store.data["cycle"] = None
        self.store.schedule_save()
        if self.store.settings[CONF_RESET_CHECKLIST_ON_EXIT]:
            self.reset_checklist("exit")
        if self.phase is Phase.ACTIVE:
            self._spawn(self.engine.on_exit(cycle), "zones_exit")
            self._spawn(self._devices_exit(cycle), "devices_exit")
        self._spawn(self.notifier.send_summary(cycle), "summary")
        if self.phase in ACTIVE_PHASES:
            self.hass.bus.async_fire(
                EVENT_EXITED, {"cycle_id": cycle.cycle_id, "plan": cycle.plan.value}
            )
        self.phase = Phase.IDLE

    def _set_phase(self, phase: Phase) -> None:
        previous = self.phase
        if phase is previous:
            return
        self.phase = phase
        assert self.cycle is not None
        self.cycle.last_phase = phase.value
        self._save_cycle()
        self.store.log("phase", old=previous.value, new=phase.value, cycle_id=self.cycle.cycle_id)
        if phase is Phase.ACTIVE and previous is not Phase.ACTIVE:
            self._engine_entered = True
        if self.cycle.test is not None:
            return  # a rehearsal suspends nothing and tells nobody
        if phase in ACTIVE_PHASES and previous not in ACTIVE_PHASES:
            self._spawn(self.suspender.suspend(), "suspend")
            self.hass.bus.async_fire(
                EVENT_ENTERED, {"cycle_id": self.cycle.cycle_id, "plan": self.cycle.plan.value}
            )
        if phase is Phase.CHECKLIST and self.cycle.checklist_sent_at is None:
            self.cycle.checklist_sent_at = dt_util.utcnow()
            self._save_cycle()
            self._spawn(self._send_checklist(), "checklist")

    # ------------------------------------------------------------------ checklist
    def _checklist(self) -> dict[str, Any]:
        return self.store.data["checklist"]

    def remaining_items(self) -> list[str]:
        return [
            item["summary"]
            for item in self._checklist()["items"]
            if item["status"] == "needs_action"
        ]

    def checklist_click(self) -> str | None:
        entity_id = er.async_get(self.hass).async_get_entity_id(
            "todo", DOMAIN, f"{self.entry.entry_id}_checklist"
        )
        return f"/todo?entity_id={entity_id}" if entity_id else None

    async def _send_checklist(self) -> None:
        await self.notifier.send_checklist(self.remaining_items(), self.checklist_click())

    async def async_checklist_changed(self) -> None:
        """An item changed: refresh the notification on every phone, but only while it matters."""
        if self.phase is Phase.CHECKLIST:
            await self._send_checklist()

    def reset_checklist(self, reason: str) -> int:
        """Mark every item as not done again, as one bulk action that notifies nobody."""
        checklist = self._checklist()
        completed = [i["summary"] for i in checklist["items"] if i["status"] == "completed"]
        checklist["reset_pending"] = True
        for item in checklist["items"]:
            item["status"] = "needs_action"
        checklist["reset_pending"] = False
        self.store.log("checklist_reset", reason=reason, completed=completed)
        self.store.schedule_save()
        self._publish()
        return len(completed)

    def _retry_pending_checklist_reset(self) -> None:
        """Backup: a reset that did not complete is retried while nothing is in progress."""
        if self.cycle is None and self._checklist().get("reset_pending"):
            self.reset_checklist("retry")

    def _save_cycle(self) -> None:
        self.store.data["cycle"] = self.cycle.to_dict() if self.cycle else None
        self.store.schedule_save()

    def _schedule_next_boundary(self, now: datetime, settings: dict[str, Any]) -> None:
        """Wake up exactly at the next boundary; the watchdog is only the safety net."""
        if self._point_unsub:
            self._point_unsub()
            self._point_unsub = None
        melody_due = self.melody.next_due(now)
        if self.cycle is None:
            if melody_due is not None:
                self._point_unsub = async_track_point_in_utc_time(
                    self.hass, self._on_point, melody_due
                )
            return
        boundaries = [
            self.cycle.entry_at - timedelta(hours=float(settings[CONF_ASK_HOURS_BEFORE])),
            self.cycle.entry_at - timedelta(minutes=int(settings[CONF_CHECKLIST_MINUTES_BEFORE])),
            self.cycle.entry_at - timedelta(minutes=int(settings[CONF_PREFLIGHT_MINUTES_BEFORE])),
            self.cycle.entry_at,
            self.cycle.exit_at,
            *self.devices.actions.lead_start_times(self.cycle),
            *([melody_due] if melody_due is not None else []),
        ]
        if self.phase is Phase.ACTIVE:
            for engine in (self.engine, self.devices):
                change = engine.next_boundary(self.cycle, now)
                if change is not None:
                    boundaries.append(change)
        future = [moment for moment in boundaries if moment > now]
        if future:
            self._point_unsub = async_track_point_in_utc_time(
                self.hass, self._on_point, min(future)
            )

    def _maybe_run_device_actions(self, now: datetime) -> None:
        """Actions before Shabbat (native Sabbath modes) and retries of those after it."""
        cycle = self.cycle
        wants_lead = (
            cycle is not None
            and cycle.test is None
            and now < cycle.entry_at
            and cycle.plan is not Plan.AWAY
            and self.phase not in ACTIVE_PHASES
        )
        if self._device_actions_running or not (wants_lead or self.devices.actions.pending):
            return
        self._device_actions_running = True
        self._spawn(self._device_actions(cycle if wants_lead else None, now), "device_actions")

    async def _device_actions(self, cycle: CycleRecord | None, now: datetime) -> None:
        try:
            if cycle is not None:
                for device, action in await self.devices.actions.lead_tick(cycle, now):
                    await self.notifier.send_device_alert("lead_failed", device.name, action["id"])
                self._save_cycle()
            for item in await self.devices.actions.run_pending(now):
                await self.notifier.send_device_alert(
                    "exit_failed", item["device_name"], item["action"]["id"]
                )
        finally:
            self._device_actions_running = False

    async def _devices_exit(self, cycle: CycleRecord) -> None:
        """Shabbat is over: devices do their exit behaviour, then the queued exit actions."""
        await self.devices.on_exit(cycle)
        if not self._device_actions_running:  # otherwise the running pass picks them up
            self._device_actions_running = True
            await self._device_actions(None, dt_util.utcnow())
        for name in self.devices.safety_failures(cycle):
            await self.notifier.send_device_alert("safety_failed", name, "")
        for device in self.devices.devices.values():
            if device.is_cycle and device.enabled:
                for kind, detail in self.devices.cycles.problems(cycle, device):
                    await self.notifier.send_device_alert(kind, device.name, detail)

    async def _entry_pass(self, cycle: CycleRecord, now: datetime) -> None:
        """Zones and devices at entry, then one alert about whatever did not take."""
        before = len(cycle.failures)
        await asyncio.gather(self.engine.on_entry(cycle, now), self.devices.on_entry(cycle, now))
        await self._alert_entry_failures(cycle, before)

    async def _alert_entry_failures(self, cycle: CycleRecord, before: int) -> None:
        """Tell the phones which entities failed at entry (setting ``entry_failure_alert``).

        ``all`` also reports entities that are unavailable (a "failed" and an "unavailable"
        message); ``failed`` leaves out the unavailable ones; ``off`` sends nothing.
        """
        mode = self.store.settings[CONF_ENTRY_FAILURE_ALERT]
        if mode == "off" or cycle.test is not None:
            return
        unavailable: list[str] = []
        failed: list[str] = []
        for entity_id in dict.fromkeys(cycle.failures[before:]):
            state = self.hass.states.get(entity_id)
            name = state.name if state is not None else entity_id
            if state is None or state.state in ("unavailable", "unknown"):
                unavailable.append(name)
            else:
                failed.append(name)
        if failed:
            await self.notifier.send_device_alert("entry_failed", ", ".join(failed), "")
        if unavailable and mode == "all":
            await self.notifier.send_device_alert(
                "entry_unavailable", ", ".join(unavailable), ""
            )
        if failed or unavailable:
            self.store.log("entry_failure_alert", failed=failed, unavailable=unavailable, mode=mode)

    async def _away_all(self, cycle: CycleRecord, reason: str) -> None:
        """ "Not home": lights off, and every device does its away action."""
        await self.engine.away_off(cycle, reason)
        await self.devices.away_off(cycle, reason)

    # ------------------------------------------------------------------ skips
    @callback
    def _on_zones_changed(self) -> None:
        """A zone was created, edited or deleted: forget skips of zones that are gone."""
        known = {self.engine.zone_key(zid) for zid in self.store.data["zones"]} | {
            self.devices.device_key(did) for did in self.store.data["devices"]
        }
        skips = self._skips()
        for key in [k for k in skips if k not in known]:
            del skips[key]
        if self.cycle is not None:
            self._save_cycle()
        self._publish()

    def _skips(self) -> dict[str, str]:
        """Where skips live: in the cycle once there is one, otherwise waiting for it."""
        return self.cycle.skips if self.cycle is not None else self.store.data["pending_skips"]

    def is_zone_skipped(self, zone_id: str) -> bool:
        return self.engine.zone_key(zone_id) in self._skips()

    def zone_skip_behavior(self, zone_id: str) -> str | None:
        return self._skips().get(self.engine.zone_key(zone_id))

    async def async_set_zone_skip(
        self,
        zone_id: str,
        skipped: bool,
        *,
        behavior: str | None = None,
        by: str | None = None,
    ) -> None:
        """Skip a zone for the coming Shabbat only, or bring it back.

        The zone's dial and rooms are untouched, and the skip disappears by itself when
        this Shabbat ends. It can be changed until the moment Shabbat starts.
        """
        zone = self.engine.get_zone(zone_id)
        if zone is None:
            raise HomeAssistantError(f"Unknown zone {zone_id}")
        if behavior is not None and behavior not in ("off", "none"):
            raise HomeAssistantError("behavior must be 'off' or 'none'")
        async with self._lock:
            if self.phase in ACTIVE_PHASES or (
                self.cycle is not None and dt_util.utcnow() >= self.cycle.entry_at
            ):
                self.store.log("skip_rejected_locked", zone=zone_id, by=by)
                raise HomeAssistantError("Shabbat has started: skips can no longer be changed")
            skips = self._skips()
            key = self.engine.zone_key(zone_id)
            if skipped:
                skips[key] = behavior or zone.skip_behavior
            else:
                skips.pop(key, None)
            if self.cycle is not None:
                self._save_cycle()
            self.store.schedule_save()
            self.store.log("skip", zone=zone_id, skipped=skipped, by=by)
            self._publish()

    # ------------------------------------------------------------------ rehearsal
    def _check_live_entity(self, entity_id: str) -> None:
        if self.hass.states.get(entity_id) is None:
            raise HomeAssistantError(f"Unknown entity {entity_id}")
        entry = er.async_get(self.hass).async_get(entity_id)
        platform = entry.platform if entry else ""
        if platform in RESTRICTED_DOMAINS_NEVER_LIVE or "dolphin" in entity_id:
            raise HomeAssistantError(f"{entity_id} (the boiler) can never be part of a test")
        for device in self.devices.devices.values():
            if self.devices.entity_id_of(device) == entity_id and device.safety_class in (
                "heating",
                "water",
                "access",
            ):
                raise HomeAssistantError(
                    f"{entity_id} is a {device.safety_class} device and cannot be live in a test"
                )

    async def async_start_test(
        self,
        *,
        entry_in_minutes: int,
        duration_minutes: int,
        live: list[str],
        faults: dict[str, int],
        by: str | None = None,
    ) -> dict[str, Any]:
        """Start a rehearsal: a whole cycle on a weekday, with only ``live`` entities operated."""
        now = dt_util.utcnow()
        if self.cycle is not None:
            raise HomeAssistantError("A cycle already exists (a test or the coming Shabbat)")
        candle = self._calendar_datetime(JC_KEY_CANDLE_LIGHTING)
        havdalah = self._calendar_datetime(JC_KEY_HAVDALAH)
        if candle is None or havdalah is None:
            raise HomeAssistantError("The Jewish calendar is not available")
        entry_at = now + timedelta(minutes=entry_in_minutes)
        exit_at = entry_at + timedelta(minutes=duration_minutes)
        if now < havdalah and candle - timedelta(hours=LEAD_TIME_HOURS) <= exit_at:
            raise HomeAssistantError(
                f"The test must end {LEAD_TIME_HOURS} hours before Shabbat starts"
            )
        for entity_id in live:
            self._check_live_entity(entity_id)
        stray = [entity for entity in faults if entity not in live]
        if stray:
            raise HomeAssistantError(f"Faults can only be injected into live entities: {stray}")

        cycle = CycleRecord(
            cycle_id=f"test-{dt_util.as_local(now):%Y%m%d-%H%M}",
            candle_lighting=entry_at,
            havdalah=exit_at,
            entry_at=entry_at,
            exit_at=exit_at,
            plan=Plan.HOME,
            plan_source=PlanSource.MANUAL,
            asked_at=now,
            checklist_sent_at=now,
            preflight_done=True,
        )
        cycle.test = {
            "started": now.isoformat(),
            "live": sorted(live),
            "faults": dict(faults),
            "max_commands": DEFAULT_MAX_COMMANDS,
            "snapshot": snapshot(self.hass, sorted(live)),
            "by": by,
        }
        self.cycle = cycle
        self.actuator.rehearsal = Rehearsal.from_record(cycle.test)
        self._save_cycle()
        self.store.log(
            "test_started",
            cycle_id=cycle.cycle_id,
            entry_at=entry_at.isoformat(),
            exit_at=exit_at.isoformat(),
            live=sorted(live),
            faults=dict(faults),
            by=by,
        )
        await self.async_refresh()
        return {
            "cycle_id": cycle.cycle_id,
            "entry_at": entry_at.isoformat(),
            "exit_at": exit_at.isoformat(),
            "live": sorted(live),
        }

    async def async_stop_test(self) -> None:
        """End the rehearsal now: exit behaviour, then everything live is put back."""
        cycle = self.cycle
        if cycle is None or cycle.test is None:
            raise HomeAssistantError("No test cycle is running")
        cycle.exit_at = min(cycle.exit_at, dt_util.utcnow())
        self._save_cycle()
        await self.async_refresh()

    async def _close_test(self, cycle: CycleRecord, was_active: bool) -> None:
        """Exit behaviour, put the live entities back, report. Never raises."""
        results: dict[str, bool] = {}
        try:
            if was_active:
                await self.engine.on_exit(cycle)
                await self.devices.on_exit(cycle, queue_actions=False)
            rehearsal = self.actuator.rehearsal
            results = await restore(
                self.hass,
                dict(cycle.test.get("snapshot", {})) if cycle.test else {},
                wait=self.actuator.wait,
                seconds_to_wait=rehearsal.seconds_to_wait if rehearsal else (lambda _e: 0.0),
            )
        except Exception:
            _LOGGER.exception("The test cycle could not be closed cleanly")
        finally:
            self.actuator.rehearsal = None
        self._report_test(cycle, results)

    def _report_test(self, cycle: CycleRecord, restored: dict[str, bool]) -> None:
        started = cycle.test.get("started", "") if cycle.test else ""
        events = [e for e in self.store.data["log"] if e["ts"] >= started]

        def count(name: str) -> int:
            return sum(1 for e in events if e["event"] == name)

        actions = [e for e in events if e["event"] == "action"]
        unresolved = sorted(set(cycle.failures))
        report = {
            "cycle_id": cycle.cycle_id,
            "live": cycle.test.get("live", []) if cycle.test else [],
            "actions": len(actions),
            "dry_run_actions": count("dry_run_action"),
            "faults_injected": count("fault_injected"),
            "retries_recovered": count("retry_recovered"),
            "retries_gave_up": count("retry_gave_up"),
            "cap_reached": count("test_cap_reached"),
            "unresolved_failures": unresolved,
            "restored": restored,
            "passed": not unresolved and all(restored.values()),
        }
        self.store.log("test_report", **report)
        try:
            from homeassistant.components import persistent_notification

            lines = [
                f"{'PASSED' if report['passed'] else 'NEEDS ATTENTION'}: {cycle.cycle_id}",
                f"Commands sent: {report['actions']} (logged only: {report['dry_run_actions']})",
                f"Faults injected: {report['faults_injected']}, "
                f"recovered by retry: {report['retries_recovered']}",
                f"Unresolved: {', '.join(unresolved) or 'none'}",
                f"Restored: {', '.join(k for k, ok in restored.items() if ok) or 'none'}",
            ]
            persistent_notification.async_create(
                self.hass,
                "\n".join(lines),
                title="Shabbat Clock test report",
                notification_id="shabbat_clock_test_report",
            )
        except Exception:
            _LOGGER.debug("Could not show the test report", exc_info=True)

    async def async_run_now(self, kind: str, item_id: str) -> bool:
        """Apply one zone or device's wanted state right now. Needs a cycle to record into."""
        if self.cycle is None:
            raise HomeAssistantError("There is no upcoming Shabbat yet")
        now = dt_util.utcnow()
        engine = self.engine if kind == "zone" else self.devices
        ran = await engine.run_now(self.cycle, item_id, now)
        self._save_cycle()
        return ran

    def is_device_skipped(self, device_id: str) -> bool:
        return self.devices.device_key(device_id) in self._skips()

    async def async_set_device_skip(
        self,
        device_id: str,
        skipped: bool,
        *,
        behavior: str | None = None,
        by: str | None = None,
    ) -> None:
        """Skip a device for the coming Shabbat only (same rules as skipping a zone)."""
        device = self.devices.get_device(device_id)
        if device is None:
            raise HomeAssistantError(f"Unknown device {device_id}")
        if behavior is not None and behavior not in ("off", "none"):
            raise HomeAssistantError("behavior must be 'off' or 'none'")
        async with self._lock:
            if self.phase in ACTIVE_PHASES or (
                self.cycle is not None and dt_util.utcnow() >= self.cycle.entry_at
            ):
                self.store.log("skip_rejected_locked", device=device_id, by=by)
                raise HomeAssistantError("Shabbat has started: skips can no longer be changed")
            skips = self._skips()
            key = self.devices.device_key(device_id)
            if skipped:
                skips[key] = behavior or device.skip_behavior
            else:
                skips.pop(key, None)
            if self.cycle is not None:
                self._save_cycle()
            self.store.schedule_save()
            self.store.log("skip", device=device_id, skipped=skipped, by=by)
            self._publish()

    # ------------------------------------------------------------------ plan API
    def _apply_plan(self, plan: Plan, source: PlanSource, by: str | None) -> bool:
        assert self.cycle is not None
        same_plan = self.cycle.plan is plan
        if same_plan and self.cycle.plan_source is source:
            return False
        previous = self.cycle.plan
        self.cycle.plan = plan
        self.cycle.plan_source = source
        self.cycle.answered_by = by
        self._save_cycle()
        self.store.log("plan", old=previous.value, new=plan.value, source=source.value, by=by)
        if (
            plan is Plan.AWAY
            and self.store.settings[CONF_AWAY_TIMING] == AWAY_ON_DECISION
            and dt_util.utcnow() < self.cycle.entry_at
        ):
            # Switch off now, and again at entry to catch anything switched on meanwhile.
            self._spawn(self._away_all(self.cycle, "decision"), "away_decision")
        if not same_plan:
            self.hass.bus.async_fire(
                EVENT_PLAN_CHANGED,
                {
                    "cycle_id": self.cycle.cycle_id,
                    "plan": plan.value,
                    "source": source.value,
                    "by": by,
                },
            )
        return True

    async def async_set_plan(
        self,
        plan: Plan,
        *,
        source: PlanSource = PlanSource.MANUAL,
        by: str | None = None,
        force: bool = False,
    ) -> bool:
        """Set the plan. Returns False if it was ignored (an answer already exists).

        Locked once Shabbat has started (spec section 6.6). Before the cycle is latched
        the choice is remembered and applied when it is.
        """
        async with self._lock:
            if self.cycle is None:
                if plan is Plan.UNKNOWN:
                    self.store.data["preset_plan"] = None
                else:
                    self.store.data["preset_plan"] = plan.value
                self.store.log("preset_plan", plan=plan.value, by=by)
                self.store.schedule_save()
                self._publish()
                return True
            if self.phase in ACTIVE_PHASES:
                self.store.log("plan_rejected_locked", requested=plan.value, by=by)
                raise HomeAssistantError("Shabbat has started: the plan can no longer be changed")
            if (
                not force
                and source is PlanSource.ANSWER
                and self.cycle.plan_source is PlanSource.ANSWER
            ):
                return False  # the first answer wins (spec section 7.3)
            changed = self._apply_plan(plan, source, by)
        await self.async_refresh()
        return changed

    # ------------------------------------------------------------------ read model
    @property
    def plan(self) -> Plan:
        if self.cycle is not None:
            return self.cycle.plan
        preset = self.store.data.get("preset_plan")
        return Plan(preset) if preset else Plan.UNKNOWN

    @property
    def next_entry(self) -> datetime | None:
        if self.cycle is not None:
            return self.cycle.entry_at
        return self._upcoming("entry")

    @property
    def next_exit(self) -> datetime | None:
        if self.cycle is not None:
            return self.cycle.exit_at
        return self._upcoming("exit")

    def _upcoming(self, which: str) -> datetime | None:
        """Entry / exit of the next block straight from the sensors (before latching)."""
        candle = self._calendar_datetime(JC_KEY_CANDLE_LIGHTING)
        havdalah = self._calendar_datetime(JC_KEY_HAVDALAH)
        settings = self.store.settings
        if which == "entry" and candle:
            return candle + timedelta(minutes=int(settings[CONF_ENTRY_OFFSET_MIN]))
        if which == "exit" and havdalah:
            return havdalah + timedelta(minutes=int(settings[CONF_EXIT_OFFSET_MIN]))
        return None
