"""Operating devices with verification and retries (spec section 9.5).

Every command that changes a light or device goes through here, so that:

* the result is **verified** against Home Assistant's state after a short delay;
* a failure is retried a few times with a growing wait, only for what actually failed;
* nothing is ever raised to the caller: a stuck bulb must not stop a Shabbat cycle;
* in dry-run mode nothing is operated at all, only logged;
* commands for the same key (for example one zone) never overlap.

Verification checks Home Assistant's idea of the state, not the physical device.
"""

from __future__ import annotations

import asyncio
import logging
import time
from collections.abc import Awaitable, Callable, Iterable
from dataclasses import dataclass, field
from typing import TYPE_CHECKING, Any

from homeassistant.core import HomeAssistant

from .const import CONF_DRY_RUN

if TYPE_CHECKING:
    from .adapters import Command
    from .rehearsal import Rehearsal
    from .store import ShabbatStore

_LOGGER = logging.getLogger(__name__)

VERIFY_DELAY_SECONDS = 3.0
MAX_ATTEMPTS = 3
SERVICE_TIMEOUT_SECONDS = 20
STAGGER_SECONDS = 1.5


@dataclass
class ActuationResult:
    """What happened to a batch of entities."""

    ok: list[str] = field(default_factory=list)
    failed: list[str] = field(default_factory=list)
    dry_run: bool = False
    attempts: int = 0

    @property
    def all_ok(self) -> bool:
        return not self.failed


class Actuator:
    """Turns entities on or off and checks that it worked."""

    def __init__(
        self,
        hass: HomeAssistant,
        store: ShabbatStore,
        *,
        verify_delay: float | None = None,
        max_attempts: int | None = None,
    ) -> None:
        self.hass = hass
        self.store = store
        # Read the module constants at call time so tests can shorten them.
        self.verify_delay = VERIFY_DELAY_SECONDS if verify_delay is None else verify_delay
        self.max_attempts = MAX_ATTEMPTS if max_attempts is None else max_attempts
        self._locks: dict[str, asyncio.Lock] = {}
        self._sleep: Callable[[float], Awaitable[Any]] = asyncio.sleep
        # Set while a rehearsal ("test cycle") runs: limits what is really operated.
        self.rehearsal: Rehearsal | None = None

    def _lock(self, key: str) -> asyncio.Lock:
        return self._locks.setdefault(key, asyncio.Lock())

    @property
    def dry_run(self) -> bool:
        return bool(self.store.settings[CONF_DRY_RUN])

    def matches(self, entity_id: str, on: bool) -> bool:
        """Whether Home Assistant currently shows ``entity_id`` as on / off."""
        state = self.hass.states.get(entity_id)
        return state is not None and state.state == ("on" if on else "off")

    async def _gate(self, key: str, entity_ids: list[str]) -> list[str]:
        """Rehearsal only: pace, cap and fault-inject; returns what really gets a command."""
        rehearsal = self.rehearsal
        if rehearsal is None or not entity_ids:
            return entity_ids
        pause = max(rehearsal.seconds_to_wait(entity_id) for entity_id in entity_ids)
        if pause > 0:
            await self._sleep(pause)  # keep the gap between commands to the same entity
        allowed: list[str] = []
        for entity_id in entity_ids:
            sent = rehearsal.counts.get(entity_id, 0)
            if sent >= rehearsal.max_commands:
                if sent == rehearsal.max_commands:
                    rehearsal.counts[entity_id] = sent + 1  # say it once
                    self.store.log("test_cap_reached", entity=entity_id, limit=sent)
                continue
            rehearsal.counts[entity_id] = sent + 1
            rehearsal.last_command[entity_id] = time.monotonic()
            if rehearsal.faults.get(entity_id, 0) > 0:
                rehearsal.faults[entity_id] -= 1
                self.store.log("fault_injected", key=key, entity=entity_id)
                continue
            allowed.append(entity_id)
        return allowed

    async def wait(self, seconds: float) -> None:
        """Sleep (replaceable in tests through ``_sleep``)."""
        await self._sleep(seconds)

    def is_muted(self, entity_id: str) -> bool:
        """True when a rehearsal is on and this entity is not one of the live ones."""
        return self.rehearsal is not None and not self.rehearsal.is_live(entity_id)

    async def _call_staggered(self, entity_ids: list[str], on: bool) -> None:
        """One call per entity with a pause between them.

        Used for retries: two relays behind one radio (a double switch without a
        neutral wire) often drop the second of two commands that arrive together.
        """
        for index, entity_id in enumerate(entity_ids):
            if index:
                await self._sleep(STAGGER_SECONDS)
            await self._call([entity_id], on)

    async def _call(self, entity_ids: list[str], on: bool) -> None:
        """One service call for a batch. Errors are logged, never raised."""
        service = "turn_on" if on else "turn_off"
        try:
            async with asyncio.timeout(SERVICE_TIMEOUT_SECONDS):
                await self.hass.services.async_call(
                    "homeassistant", service, {"entity_id": entity_ids}, blocking=True
                )
        except Exception as err:
            _LOGGER.warning("homeassistant.%s failed for %s: %s", service, entity_ids, err)

    async def run_command(
        self,
        key: str,
        entity_id: str,
        command: Command,
        *,
        reason: str,
        attempts: int | None = None,
        verify_delay: float | None = None,
    ) -> ActuationResult:
        """Send a device command (several service calls), verify it, retry if it did not take.

        ``verify_delay`` overrides the actuator's default for devices that answer slowly.
        """
        result = ActuationResult()
        if self.dry_run or self.is_muted(entity_id):
            result.dry_run = True
            self.store.log(
                "dry_run_action",
                key=key,
                reason=reason,
                state=command.description,
                targets=[entity_id],
            )
            return result
        delay = self.verify_delay if verify_delay is None else verify_delay
        limit = self.max_attempts if attempts is None else attempts
        async with self._lock(key):
            done = False
            for attempt in range(1, limit + 1):
                result.attempts = attempt
                if await self._gate(key, [entity_id]):
                    for domain, service, data in command.calls:
                        await self._call_service(domain, service, data)
                for _ in range(command.wait_steps):
                    await self._sleep(delay * attempt)
                    if command.verify(self.hass.states.get(entity_id)):
                        done = True
                        break
                if done:
                    break
        if done:
            result.ok = [entity_id]
        else:
            result.failed = [entity_id]
            _LOGGER.warning("Could not apply %s to %s", command.description, entity_id)
        self.store.log(
            "action",
            key=key,
            reason=reason,
            state=command.description,
            ok=len(result.ok),
            failed=result.failed,
            attempts=result.attempts,
        )
        return result

    async def _call_service(self, domain: str, service: str, data: dict[str, Any]) -> None:
        try:
            async with asyncio.timeout(SERVICE_TIMEOUT_SECONDS):
                await self.hass.services.async_call(domain, service, data, blocking=True)
        except Exception as err:
            _LOGGER.warning("%s.%s failed for %s: %s", domain, service, data.get("entity_id"), err)

    async def apply(
        self, key: str, entity_ids: Iterable[str], on: bool, *, reason: str
    ) -> ActuationResult:
        """Set ``entity_ids`` on or off, verify, and retry what did not take."""
        targets = list(dict.fromkeys(entity_ids))
        result = ActuationResult()
        if not targets:
            return result

        if self.dry_run:
            result.dry_run = True
            self.store.log(
                "dry_run_action",
                key=key,
                reason=reason,
                state="on" if on else "off",
                targets=targets,
            )
            return result

        if self.rehearsal is not None:
            muted = [entity for entity in targets if self.is_muted(entity)]
            if muted:
                self.store.log(
                    "dry_run_action",
                    key=key,
                    reason=reason,
                    state="on" if on else "off",
                    targets=muted,
                )
            targets = [entity for entity in targets if entity not in muted]
            if not targets:
                result.dry_run = True
                return result

        async with self._lock(key):
            pending = targets
            for attempt in range(1, self.max_attempts + 1):
                result.attempts = attempt
                send = await self._gate(key, pending)
                if send and (attempt == 1 or len(send) == 1):
                    await self._call(send, on)
                elif send:
                    await self._call_staggered(send, on)
                await self._sleep(self.verify_delay * attempt)
                pending = [entity for entity in pending if not self.matches(entity, on)]
                if not pending:
                    break

        result.failed = pending
        result.ok = [entity for entity in targets if entity not in pending]
        self.store.log(
            "action",
            key=key,
            reason=reason,
            state="on" if on else "off",
            ok=len(result.ok),
            failed=result.failed,
            attempts=result.attempts,
        )
        if result.failed:
            _LOGGER.warning("Could not set %s to %s: %s", key, on, result.failed)
        return result
