"""Services that create, change and delete zones and devices (administrators only).

These are the same operations the settings page will use through the WebSocket API (M4);
until then they let an administrator set things up from Developer tools or a script.
"""

from __future__ import annotations

import copy
from collections.abc import Callable
from typing import Any

import voluptuous as vol
from homeassistant.core import HomeAssistant, ServiceCall, SupportsResponse
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import entity_registry as er

from .access import ROLE_ADMIN, ROLE_VIEWER, async_require
from .circuit_engine import UNASSIGNED
from .const import DOMAIN
from .coordinator import ShabbatCoordinator
from .devices import DeviceError
from .store import RevisionConflictError
from .zones import ZoneError

SERVICE_SAVE_ZONE = "save_zone"
SERVICE_DELETE_ZONE = "delete_zone"
SERVICE_SET_LIGHT_ZONE = "set_light_zone"
SERVICE_SAVE_DEVICE = "save_device"
SERVICE_DELETE_DEVICE = "delete_device"
SERVICE_LIST_CONFIG = "list_config"

SERVICES = (
    SERVICE_SAVE_ZONE,
    SERVICE_DELETE_ZONE,
    SERVICE_SET_LIGHT_ZONE,
    SERVICE_SAVE_DEVICE,
    SERVICE_DELETE_DEVICE,
    SERVICE_LIST_CONFIG,
)


async def _require_admin(hass: HomeAssistant, call: ServiceCall) -> None:
    """Calls from the UI or API must come from an administrator (automations are trusted)."""
    await _check(hass, call, ROLE_ADMIN)


async def _check(hass: HomeAssistant, call: ServiceCall, minimum: str) -> None:
    await async_require(
        hass, _coordinator(hass).store, call.context.user_id, minimum, context=call.context
    )


def _coordinator(hass: HomeAssistant) -> ShabbatCoordinator:
    for entry in hass.config_entries.async_entries(DOMAIN):
        if hasattr(entry, "runtime_data"):
            return entry.runtime_data
    raise ServiceValidationError("Shabbat Clock is not set up")


def registry_id(hass: HomeAssistant, value: str) -> str:
    """Accept an entity id or a registry id; the integration stores registry ids."""
    entry = er.async_get(hass).async_get(value) or er.async_get(hass).entities.get_entry(value)
    if entry is None:
        raise ServiceValidationError(f"Unknown entity {value}")
    return entry.id


def map_cycle_entities(cycle: dict[str, Any], convert: Callable[[str], str]) -> None:
    """Apply ``convert`` to every entity reference inside an appliance cycle section."""
    for key in ("prepare_steps", "after_finish_steps"):
        for step in cycle.get(key) or []:
            if step.get("entity"):
                step["entity"] = convert(step["entity"])
            verify = step.get("verify")
            if verify and verify.get("entity"):
                verify["entity"] = convert(verify["entity"])
    for condition in [
        *(cycle.get("ready_when") or []),
        *[c for c in (cycle.get("started_when"), cycle.get("finished_when")) if c],
    ]:
        if condition.get("entity"):
            condition["entity"] = convert(condition["entity"])


def resolve_device_fields(hass: HomeAssistant, raw: dict[str, Any]) -> dict[str, Any]:
    """Device fields with every entity reference turned into a registry id."""
    fields = copy.deepcopy(raw)
    if "entity" in fields:
        fields["entity"] = registry_id(hass, fields["entity"])
    guard = fields.get("guard")
    if isinstance(guard, dict):
        if guard.get("idle_entity"):
            guard["idle_entity"] = registry_id(hass, guard["idle_entity"])
        else:
            guard.pop("idle_entity", None)  # cleared in the editor
    for key in ("lead_actions", "exit_actions"):
        for action in fields.get(key, []):
            target = action.get("target", {})
            if target.get("entity"):
                target["entity"] = registry_id(hass, target["entity"])
            verify = action.get("verify")
            if verify and verify.get("entity"):
                verify["entity"] = registry_id(hass, verify["entity"])
    if isinstance(fields.get("cycle"), dict):
        map_cycle_entities(fields["cycle"], lambda value: registry_id(hass, value))
    return fields


def async_register_config_services(hass: HomeAssistant) -> None:
    async def save_zone(call: ServiceCall) -> dict[str, Any]:
        await _require_admin(hass, call)
        engine = _coordinator(hass).engine
        zone_id = call.data.get("id")
        try:
            if zone_id:
                zone = engine.update_zone(
                    zone_id,
                    call.data["fields"],
                    expected_revision=call.data.get("expected_revision"),
                    rooms=call.data.get("rooms"),
                    allow_move=call.data.get("allow_move", False),
                )
            else:
                zone = engine.create_zone(
                    call.data["fields"],
                    rooms=call.data.get("rooms"),
                    allow_move=call.data.get("allow_move", False),
                )
        except (ZoneError, RevisionConflictError) as err:
            raise ServiceValidationError(str(err)) from err
        await _coordinator(hass).async_refresh()
        return {"zone": zone.to_dict(), "rooms": engine.rooms_of(zone.id)}

    async def delete_zone(call: ServiceCall) -> None:
        await _require_admin(hass, call)
        try:
            _coordinator(hass).engine.delete_zone(call.data["id"])
        except ZoneError as err:
            raise ServiceValidationError(str(err)) from err
        await _coordinator(hass).async_refresh()

    async def set_light_zone(call: ServiceCall) -> None:
        await _require_admin(hass, call)
        engine = _coordinator(hass).engine
        light = registry_id(hass, call.data["light"])
        zone = call.data.get("zone")
        try:
            if zone == "":
                engine.set_light_override(light, UNASSIGNED)  # back to its room's zone
            else:
                engine.set_light_override(light, zone)  # None: no zone at all
        except ZoneError as err:
            raise ServiceValidationError(str(err)) from err
        await _coordinator(hass).async_refresh()

    async def save_device(call: ServiceCall) -> dict[str, Any]:
        await _require_admin(hass, call)
        devices = _coordinator(hass).devices
        fields = resolve_device_fields(hass, call.data["fields"])
        try:
            if call.data.get("id"):
                device = devices.update_device(
                    call.data["id"], fields, expected_revision=call.data.get("expected_revision")
                )
            else:
                device = devices.create_device(fields)
        except (DeviceError, RevisionConflictError) as err:
            raise ServiceValidationError(str(err)) from err
        await _coordinator(hass).async_refresh()
        return {"device": device.to_dict()}

    async def delete_device(call: ServiceCall) -> None:
        await _require_admin(hass, call)
        try:
            _coordinator(hass).devices.delete_device(call.data["id"])
        except DeviceError as err:
            raise ServiceValidationError(str(err)) from err
        await _coordinator(hass).async_refresh()

    async def list_config(call: ServiceCall) -> dict[str, Any]:
        await _check(hass, call, ROLE_VIEWER)
        coordinator = _coordinator(hass)
        engine = coordinator.engine
        return {
            "zones": [
                {**zone.to_dict(), "rooms": engine.rooms_of(zone.id)}
                for zone in engine.zones.values()
            ],
            "light_override": dict(engine.light_override),
            "devices": [device.to_dict() for device in coordinator.devices.devices.values()],
            "unassigned_lights": [light.entity_id for light in engine.unassigned_lights()],
            "settings": dict(coordinator.store.settings),
        }

    hass.services.async_register(
        DOMAIN,
        SERVICE_SAVE_ZONE,
        save_zone,
        schema=vol.Schema(
            {
                vol.Optional("id"): str,
                vol.Required("fields"): dict,
                vol.Optional("rooms"): [str],
                vol.Optional("expected_revision"): int,
                vol.Optional("allow_move", default=False): bool,
            }
        ),
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN, SERVICE_DELETE_ZONE, delete_zone, schema=vol.Schema({vol.Required("id"): str})
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_SET_LIGHT_ZONE,
        set_light_zone,
        schema=vol.Schema({vol.Required("light"): str, vol.Required("zone"): vol.Any(str, None)}),
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_SAVE_DEVICE,
        save_device,
        schema=vol.Schema(
            {
                vol.Optional("id"): str,
                vol.Required("fields"): dict,
                vol.Optional("expected_revision"): int,
            }
        ),
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN, SERVICE_DELETE_DEVICE, delete_device, schema=vol.Schema({vol.Required("id"): str})
    )
    hass.services.async_register(
        DOMAIN, SERVICE_LIST_CONFIG, list_config, supports_response=SupportsResponse.ONLY
    )


def async_unregister_config_services(hass: HomeAssistant) -> None:
    for service in SERVICES:
        hass.services.async_remove(DOMAIN, service)
