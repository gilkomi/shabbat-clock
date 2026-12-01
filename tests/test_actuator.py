"""The actuator: verification, retries, dry-run and serialization."""

from __future__ import annotations

import asyncio

from homeassistant.core import HomeAssistant, ServiceCall

from custom_components.shabbat_clock.actuator import Actuator
from custom_components.shabbat_clock.store import ShabbatStore


async def make(hass: HomeAssistant, **kwargs) -> tuple[Actuator, ShabbatStore]:
    store = ShabbatStore(hass, "act")
    await store.async_load()
    actuator = Actuator(hass, store, verify_delay=0, **kwargs)

    async def no_wait(_: float) -> None:
        return None

    actuator._sleep = no_wait  # tests do not wait for real seconds
    return actuator, store


def register_homeassistant_services(hass: HomeAssistant, behaviour) -> list[tuple[str, list[str]]]:
    """Fake ``homeassistant.turn_on/off``. ``behaviour(entity_id, on, call_number)`` -> state."""
    calls: list[tuple[str, list[str]]] = []
    counts: dict[str, int] = {}

    def handler(on: bool):
        async def run(call: ServiceCall) -> None:
            entities = list(call.data["entity_id"])
            calls.append(("on" if on else "off", entities))
            for entity in entities:
                counts[entity] = counts.get(entity, 0) + 1
                state = behaviour(entity, on, counts[entity])
                if state is not None:
                    hass.states.async_set(entity, state)

        return run

    hass.services.async_register("homeassistant", "turn_on", handler(True))
    hass.services.async_register("homeassistant", "turn_off", handler(False))
    return calls


async def test_success_on_the_first_try(hass: HomeAssistant) -> None:
    actuator, _ = await make(hass)
    calls = register_homeassistant_services(hass, lambda e, on, n: "on" if on else "off")
    result = await actuator.apply("zone:main", ["light.a", "light.b"], True, reason="entry")
    assert result.all_ok
    assert sorted(result.ok) == ["light.a", "light.b"]
    assert result.attempts == 1
    assert calls == [("on", ["light.a", "light.b"])]  # one call for the whole batch


async def test_only_the_failures_are_retried(hass: HomeAssistant) -> None:
    actuator, _ = await make(hass)

    def behaviour(entity: str, on: bool, number: int) -> str | None:
        if entity == "light.slow" and number < 2:
            return None  # ignores the first command
        return "on" if on else "off"

    calls = register_homeassistant_services(hass, behaviour)
    result = await actuator.apply("zone:main", ["light.ok", "light.slow"], True, reason="entry")
    assert result.all_ok
    assert result.attempts == 2
    assert calls == [("on", ["light.ok", "light.slow"]), ("on", ["light.slow"])]


async def test_a_light_that_never_responds_is_reported_not_raised(hass: HomeAssistant) -> None:
    actuator, store = await make(hass)
    calls = register_homeassistant_services(hass, lambda e, on, n: None)
    hass.states.async_set("light.dead", "unavailable")
    result = await actuator.apply("zone:main", ["light.dead"], True, reason="entry")
    assert result.failed == ["light.dead"]
    assert result.ok == []
    assert result.attempts == 3
    assert len(calls) == 3
    assert any(e["event"] == "action" and e["failed"] == ["light.dead"] for e in store.data["log"])


async def test_a_missing_service_does_not_raise(hass: HomeAssistant) -> None:
    actuator, _ = await make(hass)
    result = await actuator.apply("zone:main", ["light.a"], False, reason="exit")
    assert result.failed == ["light.a"]


async def test_dry_run_operates_nothing(hass: HomeAssistant) -> None:
    actuator, store = await make(hass)
    store.update_settings({"dry_run": True})
    calls = register_homeassistant_services(hass, lambda e, on, n: "on")
    result = await actuator.apply("zone:main", ["light.a"], True, reason="entry")
    assert result.dry_run
    assert calls == []
    entry = next(e for e in store.data["log"] if e["event"] == "dry_run_action")
    assert entry["targets"] == ["light.a"] and entry["state"] == "on"


async def test_duplicates_and_empty_batches(hass: HomeAssistant) -> None:
    actuator, _ = await make(hass)
    calls = register_homeassistant_services(hass, lambda e, on, n: "off")
    assert (await actuator.apply("k", [], False, reason="x")).all_ok
    assert calls == []
    result = await actuator.apply("k", ["light.a", "light.a"], False, reason="x")
    assert result.ok == ["light.a"]
    assert calls == [("off", ["light.a"])]


async def test_commands_for_the_same_key_do_not_overlap(hass: HomeAssistant) -> None:
    actuator, _ = await make(hass)
    order: list[str] = []
    gate = asyncio.Event()

    async def slow_sleep(_: float) -> None:
        order.append("waiting")
        await gate.wait()

    actuator._sleep = slow_sleep
    register_homeassistant_services(hass, lambda e, on, n: "on" if on else "off")

    first = asyncio.create_task(actuator.apply("zone:main", ["light.a"], True, reason="1"))
    await asyncio.sleep(0)
    await asyncio.sleep(0)
    second = asyncio.create_task(actuator.apply("zone:main", ["light.a"], False, reason="2"))
    await asyncio.sleep(0)
    await asyncio.sleep(0)
    assert order == ["waiting"]  # the second one is queued behind the first
    gate.set()
    await first
    await second
    assert hass.states.get("light.a").state == "off"
