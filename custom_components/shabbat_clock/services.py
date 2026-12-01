"""Domain services (spec section 11). Permission checks are added with the roles in M4."""

from __future__ import annotations

from typing import Any

import voluptuous as vol
from homeassistant.core import HomeAssistant, ServiceCall, SupportsResponse
from homeassistant.exceptions import ServiceValidationError

from .access import ROLE_ADMIN, ROLE_MEMBER, ROLE_VIEWER, async_require
from .config_services import async_register_config_services, async_unregister_config_services
from .const import DOMAIN
from .coordinator import ShabbatCoordinator
from .cycle import Plan, PlanSource
from .simulate import simulate

SERVICE_SET_PLAN = "set_plan"
SERVICE_SEND_QUESTION_NOW = "send_question_now"
SERVICE_SEND_CHECKLIST_NOW = "send_checklist_now"
SERVICE_RESET_CHECKLIST = "reset_checklist"
SERVICE_SKIP_CIRCUIT = "skip_circuit"
SERVICE_RUN_PREFLIGHT = "run_preflight"
SERVICE_SKIP_DEVICE = "skip_device"
SERVICE_SIMULATE = "simulate"
SERVICE_RUN_ZONE = "run_zone"
SERVICE_RUN_DEVICE = "run_device"
SERVICE_DISCOVER_DEVICES = "discover_devices"
SERVICE_SUGGEST_NATIVE = "suggest_native_actions"
SERVICE_START_TEST = "start_test_cycle"
SERVICE_STOP_TEST = "stop_test_cycle"


def _coordinator(hass: HomeAssistant) -> ShabbatCoordinator:
    entries = hass.config_entries.async_entries(DOMAIN)
    loaded = [entry for entry in entries if hasattr(entry, "runtime_data")]
    if not loaded:
        raise ServiceValidationError("Shabbat Clock is not set up")
    return loaded[0].runtime_data


def async_register_services(hass: HomeAssistant) -> None:
    """Register the services once for the whole domain."""

    async def check(call: ServiceCall, minimum: str) -> None:
        coordinator = _coordinator(hass)
        await async_require(
            hass, coordinator.store, call.context.user_id, minimum, context=call.context
        )

    async def set_plan(call: ServiceCall) -> None:
        await check(call, ROLE_MEMBER)
        user_id = call.context.user_id
        await _coordinator(hass).async_set_plan(
            Plan(call.data["plan"]), source=PlanSource.MANUAL, by=user_id
        )

    async def send_question_now(call: ServiceCall) -> None:
        await check(call, ROLE_MEMBER)
        coordinator = _coordinator(hass)
        if coordinator.cycle is None:
            raise ServiceValidationError("There is no upcoming Shabbat yet")
        await coordinator.notifier.send_question(coordinator.cycle)

    async def send_checklist_now(call: ServiceCall) -> None:
        await check(call, ROLE_MEMBER)
        coordinator = _coordinator(hass)
        await coordinator.notifier.send_checklist(
            coordinator.remaining_items(), coordinator.checklist_click()
        )

    async def reset_checklist(call: ServiceCall) -> None:
        await check(call, ROLE_ADMIN)
        _coordinator(hass).reset_checklist("service")

    async def run_preflight_service(call: ServiceCall) -> dict[str, Any]:
        await check(call, ROLE_ADMIN)
        return _coordinator(hass).run_preflight()

    async def skip_device(call: ServiceCall) -> None:
        await check(call, ROLE_MEMBER)
        await _coordinator(hass).async_set_device_skip(
            call.data["device"],
            call.data["skipped"],
            behavior=call.data.get("behavior"),
            by=call.context.user_id,
        )

    async def simulate_service(call: ServiceCall) -> dict[str, Any]:
        await check(call, ROLE_VIEWER)
        return simulate(_coordinator(hass))

    async def run_zone(call: ServiceCall) -> None:
        await check(call, ROLE_ADMIN)
        if not await _coordinator(hass).async_run_now("zone", call.data["zone"]):
            raise ServiceValidationError("Unknown zone")

    async def run_device(call: ServiceCall) -> None:
        await check(call, ROLE_ADMIN)
        if not await _coordinator(hass).async_run_now("device", call.data["device"]):
            raise ServiceValidationError("Unknown device")

    async def start_test(call: ServiceCall) -> dict[str, Any]:
        await check(call, ROLE_ADMIN)
        return await _coordinator(hass).async_start_test(
            entry_in_minutes=call.data["entry_in_minutes"],
            duration_minutes=call.data["duration_minutes"],
            live=list(call.data["live_entities"]),
            faults=dict(call.data["inject_faults"]),
            by=call.context.user_id,
        )

    async def stop_test(call: ServiceCall) -> None:
        await check(call, ROLE_ADMIN)
        await _coordinator(hass).async_stop_test()

    async def discover_devices(call: ServiceCall) -> dict[str, Any]:
        await check(call, ROLE_ADMIN)
        return {"entities": _coordinator(hass).devices.discover()}

    async def suggest_native(call: ServiceCall) -> dict[str, Any]:
        await check(call, ROLE_ADMIN)
        return {"suggestions": _coordinator(hass).devices.suggest_native(call.data["entity"])}

    async def skip_circuit(call: ServiceCall) -> None:
        await check(call, ROLE_MEMBER)
        await _coordinator(hass).async_set_zone_skip(
            call.data["zone"],
            call.data["skipped"],
            behavior=call.data.get("behavior"),
            by=call.context.user_id,
        )

    hass.services.async_register(
        DOMAIN,
        SERVICE_SET_PLAN,
        set_plan,
        schema=vol.Schema({vol.Required("plan"): vol.In([plan.value for plan in Plan])}),
    )
    async_register_config_services(hass)
    hass.services.async_register(DOMAIN, SERVICE_SEND_QUESTION_NOW, send_question_now)
    hass.services.async_register(DOMAIN, SERVICE_SEND_CHECKLIST_NOW, send_checklist_now)
    hass.services.async_register(DOMAIN, SERVICE_RESET_CHECKLIST, reset_checklist)
    hass.services.async_register(
        DOMAIN,
        SERVICE_RUN_PREFLIGHT,
        run_preflight_service,
        supports_response=SupportsResponse.ONLY,
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_SKIP_DEVICE,
        skip_device,
        schema=vol.Schema(
            {
                vol.Required("device"): str,
                vol.Optional("skipped", default=True): bool,
                vol.Optional("behavior"): vol.In(["off", "none"]),
            }
        ),
    )
    hass.services.async_register(
        DOMAIN, SERVICE_SIMULATE, simulate_service, supports_response=SupportsResponse.ONLY
    )
    hass.services.async_register(
        DOMAIN, SERVICE_RUN_ZONE, run_zone, schema=vol.Schema({vol.Required("zone"): str})
    )
    hass.services.async_register(
        DOMAIN, SERVICE_RUN_DEVICE, run_device, schema=vol.Schema({vol.Required("device"): str})
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_START_TEST,
        start_test,
        schema=vol.Schema(
            {
                vol.Optional("entry_in_minutes", default=2): vol.All(int, vol.Range(min=1, max=60)),
                vol.Optional("duration_minutes", default=40): vol.All(
                    int, vol.Range(min=5, max=120)
                ),
                vol.Optional("live_entities", default=[]): [str],
                vol.Optional("inject_faults", default={}): {
                    str: vol.All(int, vol.Range(min=1, max=9))
                },
            }
        ),
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(DOMAIN, SERVICE_STOP_TEST, stop_test)
    hass.services.async_register(
        DOMAIN,
        SERVICE_DISCOVER_DEVICES,
        discover_devices,
        supports_response=SupportsResponse.ONLY,
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_SUGGEST_NATIVE,
        suggest_native,
        schema=vol.Schema({vol.Required("entity"): str}),
        supports_response=SupportsResponse.ONLY,
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_SKIP_CIRCUIT,
        skip_circuit,
        schema=vol.Schema(
            {
                vol.Required("zone"): str,
                vol.Optional("skipped", default=True): bool,
                vol.Optional("behavior"): vol.In(["off", "none"]),
            }
        ),
    )


def async_unregister_services(hass: HomeAssistant) -> None:
    async_unregister_config_services(hass)
    for service in (
        SERVICE_SET_PLAN,
        SERVICE_SEND_QUESTION_NOW,
        SERVICE_SEND_CHECKLIST_NOW,
        SERVICE_RESET_CHECKLIST,
        SERVICE_SKIP_CIRCUIT,
        SERVICE_RUN_PREFLIGHT,
        SERVICE_SKIP_DEVICE,
        SERVICE_SIMULATE,
        SERVICE_RUN_ZONE,
        SERVICE_RUN_DEVICE,
        SERVICE_DISCOVER_DEVICES,
        SERVICE_SUGGEST_NATIVE,
    ):
        hass.services.async_remove(DOMAIN, service)
