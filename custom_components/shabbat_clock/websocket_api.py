"""The WebSocket API used by the two pages (spec 12.5).

Every command checks the caller's role through ``access.py``, validates its input and
returns plain JSON. Reading (``get_state`` and ``subscribe``) is for viewers; the
day-to-day actions are for members; everything that changes the configuration is for
administrators.
"""

from __future__ import annotations

import uuid
from collections.abc import Awaitable, Callable
from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError, Unauthorized
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util

from . import access
from .access import ROLE_ADMIN, ROLE_MEMBER, ROLE_VIEWER
from .circuit_engine import UNASSIGNED
from .config_services import map_cycle_entities, registry_id, resolve_device_fields
from .const import DEFAULT_SETTINGS, DOMAIN
from .coordinator import ShabbatCoordinator
from .cycle import Plan, PlanSource
from .config_flow import NOTIFY_PATTERN
from .devices import Device, DeviceError, normalize_device_fields
from .languages import (
    LanguageError,
    async_available_languages,
    language_override,
    set_language_override,
)
from .melody import validate_melody_settings
from .phones import discover_phones, resolve_notify_service
from .simulate import simulate
from .store import RevisionConflictError
from .zones import Zone, ZoneError, normalize_zone_fields

DISPLAY_DEFAULTS = {"zero": "top", "direction": "cw", "grid_minutes": 15}
DISPLAY_CHOICES = {
    "zero": ("top", "bottom"),
    "direction": ("cw", "ccw"),
    "grid_minutes": (15, 30),
}
LIST_OF_ENTITIES = ("suspend_automations", "away_lights_exclude")
PUBLIC_LOG_EVENTS = frozenset(
    {"phase", "plan", "skip", "cycle_started", "cycle_finished", "cycle_extended", "preflight"}
)

Handler = Callable[
    [HomeAssistant, ShabbatCoordinator, websocket_api.ActiveConnection, dict[str, Any], str],
    Awaitable[Any],
]


def _coordinator(hass: HomeAssistant) -> ShabbatCoordinator:
    for entry in hass.config_entries.async_entries(DOMAIN):
        if hasattr(entry, "runtime_data"):
            return entry.runtime_data
    raise HomeAssistantError("Shabbat Clock is not set up")


def clock_order(coordinator: ShabbatCoordinator) -> list[str]:
    """The order of the clocks on the view page: ``zone:<id>`` and ``device:<id>`` keys.

    Clocks that are not in the saved order (new ones) follow at the end, zones first.
    """
    known = [f"zone:{zid}" for zid in coordinator.store.data["zones"]] + [
        f"device:{did}" for did in coordinator.store.data["devices"]
    ]
    saved = [key for key in coordinator.store.data.get("clock_order", []) if key in known]
    return saved + [key for key in known if key not in saved]


def calendar_names(hass: HomeAssistant) -> dict[str, str | None]:
    """The holiday and the Torah portion, from the Jewish Calendar's own sensors (if enabled)."""
    registry = er.async_get(hass)
    found: dict[str, str | None] = {"holiday": None, "parasha": None}
    wanted = {"holiday": "holiday", "weekly_portion": "parasha"}
    for entry in registry.entities.values():
        if entry.platform != "jewish_calendar" or entry.translation_key not in wanted:
            continue
        state = hass.states.get(entry.entity_id)
        if state is not None and state.state not in ("", "unknown", "unavailable"):
            found[wanted[entry.translation_key]] = state.state
    return found


def hidden_clocks(coordinator: ShabbatCoordinator) -> list[str]:
    """Clocks the view page leaves out so it is not crowded. They keep working."""
    known = set(clock_order(coordinator))
    return [key for key in coordinator.store.data.get("clock_hidden", []) if key in known]


def display_prefs(coordinator: ShabbatCoordinator) -> dict[str, Any]:
    return {**DISPLAY_DEFAULTS, **coordinator.store.data.get("display", {})}


# ----------------------------------------------------------------------- the snapshot
def _zone_view(coordinator: ShabbatCoordinator, zone: Zone, lights: dict, now) -> dict[str, Any]:
    engine = coordinator.engine
    skip = coordinator.zone_skip_behavior(zone.id)
    return {
        **zone.to_dict(),
        "rooms": engine.rooms_of(zone.id),
        "lights": [light.entity_id for light in lights.get(zone.id, [])],
        "skipped": skip is not None,
        "skip_behavior_now": skip,
        "on_now": zone.desired_at(engine.local_minute(now)) if zone.enabled else False,
    }


def _device_view(coordinator: ShabbatCoordinator, device: Device, now) -> dict[str, Any]:
    engine = coordinator.devices
    skip = coordinator.cycle.skips.get(engine.device_key(device.id)) if coordinator.cycle else None
    if skip is None:
        skip = coordinator.store.data["pending_skips"].get(engine.device_key(device.id))
    shown = device.to_dict()
    registry = er.async_get(coordinator.hass)

    def entity_id(value: str) -> str:
        entry = registry.entities.get_entry(value)
        return entry.entity_id if entry else value

    for kind in ("lead_actions", "exit_actions"):
        for action in shown[kind]:
            action["target"] = {"entity": entity_id(action["target"]["entity"])}
            if action.get("verify"):
                action["verify"] = {
                    **action["verify"],
                    "entity": entity_id(action["verify"]["entity"]),
                }
    if shown.get("cycle"):
        map_cycle_entities(shown["cycle"], entity_id)
    if shown["guard"].get("idle_entity"):
        shown["guard"]["idle_entity"] = entity_id(shown["guard"]["idle_entity"])
    window = device.window_at(engine.local_minute(now)) if device.mode == "schedule" else None
    return {
        **shown,
        "waiting_idle": engine.is_waiting_for_idle(coordinator.cycle, device.id),
        "entity_id": engine.entity_id_of(device),
        "skipped": skip is not None,
        "skip_behavior_now": skip,
        "window_now": window["id"] if window else None,
        "cycle_status": engine.cycles.status_of(coordinator.cycle, device),
    }


async def build_state(
    hass: HomeAssistant, coordinator: ShabbatCoordinator, role: str, user_id: str | None = None
) -> dict[str, Any]:
    """Everything a page needs to draw itself, for a given role."""
    now = dt_util.utcnow()
    engine = coordinator.engine
    cycle = coordinator.cycle
    lights = engine.lights_by_zone()
    phones = []
    for phone in coordinator.store.data["phones"]:
        presence = coordinator.phone_presence.get(phone["id"])
        phones.append(
            {
                "id": phone["id"],
                "name": phone["name"],
                "presence": presence.value if presence else None,
                "counts_for_presence": phone.get("counts_for_presence", True),
                "receive_notifications": phone.get("receive_notifications", True),
            }
        )
    state: dict[str, Any] = {
        "role": role,
        "now": now.isoformat(),
        "time_zone": str(hass.config.time_zone),
        "language": hass.config.language,
        "status": {
            "phase": coordinator.phase.value,
            "plan": coordinator.plan.value,
            "plan_source": cycle.plan_source.value if cycle and cycle.plan_source else None,
            "answered_by": cycle.answered_by if cycle else None,
            "household": coordinator.household.value,
            "dry_run": bool(coordinator.store.settings["dry_run"]),
        },
        "cycle": cycle
        and {
            "id": cycle.cycle_id,
            "entry_at": cycle.entry_at.isoformat(),
            "exit_at": cycle.exit_at.isoformat(),
            "candle_lighting": cycle.candle_lighting.isoformat(),
            "havdalah": cycle.havdalah.isoformat(),
            "extended": cycle.extended,
        },
        "next_entry": coordinator.next_entry.isoformat() if coordinator.next_entry else None,
        "next_exit": coordinator.next_exit.isoformat() if coordinator.next_exit else None,
        "phones": phones,
        "zones": [_zone_view(coordinator, z, lights, now) for z in engine.zones.values()],
        "devices": [
            _device_view(coordinator, d, now) for d in coordinator.devices.devices.values()
        ],
        "checklist": [
            {"uid": i["uid"], "summary": i["summary"], "done": i["status"] == "completed"}
            for i in coordinator.store.data["checklist"]["items"]
        ],
        "display": display_prefs(coordinator),
        "order": clock_order(coordinator),
        "hidden": hidden_clocks(coordinator),
        "calendar": calendar_names(hass),
        "ui_language": user_id and language_override(coordinator.store, user_id),
        "available_languages": await async_available_languages(hass),
    }
    if role == ROLE_ADMIN:
        state["settings"] = {
            **coordinator.store.settings,
            "revision": coordinator.store.settings_revision,
        }
    return state


# ----------------------------------------------------------------------- registration
_COMMANDS: list[Any] = []


def command(name: str, minimum: str, schema: dict | None = None):
    """Declare ``shabbat_clock/<name>``: role check, error mapping, JSON result."""

    def decorator(fn: Handler):
        @websocket_api.websocket_command(
            {vol.Required("type"): f"{DOMAIN}/{name}", **(schema or {})}
        )
        @websocket_api.async_response
        async def handler(hass, connection, msg) -> None:
            try:
                coordinator = _coordinator(hass)
                role = await access.async_require(
                    hass, coordinator.store, connection.user.id, minimum
                )
                result = await fn(hass, coordinator, connection, msg, role)
            except Unauthorized:
                connection.send_error(msg["id"], "unauthorized", "You may not do that")
                return
            except RevisionConflictError as err:
                connection.send_error(msg["id"], "conflict", str(err))
                return
            except (
                ZoneError,
                DeviceError,
                access.RoleError,
                ValueError,
                HomeAssistantError,
            ) as err:
                connection.send_error(msg["id"], "invalid", str(err))
                return
            connection.send_result(msg["id"], result)

        _COMMANDS.append(handler)
        return fn

    return decorator


@callback
def async_register_commands(hass: HomeAssistant) -> None:
    if hass.data.get(f"{DOMAIN}_ws_registered"):
        return
    hass.data[f"{DOMAIN}_ws_registered"] = True
    for handler in _COMMANDS:
        websocket_api.async_register_command(hass, handler)


# ----------------------------------------------------------------------- reading
@command("get_state", ROLE_VIEWER)
async def _get_state(hass, coordinator, connection, msg, role):
    return await build_state(hass, coordinator, role, connection.user.id)


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/subscribe"})
@websocket_api.async_response
async def _subscribe(hass, connection, msg) -> None:
    """Send the state now and again whenever it changes. Re-subscribe after a role change."""
    try:
        coordinator = _coordinator(hass)
        role = await access.async_require(hass, coordinator.store, connection.user.id, ROLE_VIEWER)
    except HomeAssistantError as err:
        connection.send_error(msg["id"], "invalid", str(err))
        return
    except Unauthorized:
        connection.send_error(msg["id"], "unauthorized", "You may not do that")
        return

    async def push() -> None:
        current = await access.async_role(hass, coordinator.store, connection.user.id)
        if current != role:
            connection.send_message(websocket_api.event_message(msg["id"], {"reauth": True}))
            return
        connection.send_message(
            websocket_api.event_message(
                msg["id"], await build_state(hass, coordinator, role, connection.user.id)
            )
        )

    @callback
    def changed() -> None:
        hass.async_create_task(push())

    unsubscribe = coordinator.async_add_listener(changed)
    connection.subscriptions[msg["id"]] = unsubscribe
    connection.send_result(msg["id"])
    await push()


_COMMANDS.append(_subscribe)


@command("log_summary", ROLE_VIEWER, {vol.Optional("limit", default=30): vol.Range(1, 100)})
async def _log_summary(hass, coordinator, connection, msg, role):
    events = [e for e in coordinator.store.data["log"] if e["event"] in PUBLIC_LOG_EVENTS]
    return events[-msg["limit"] :]


@command("log", ROLE_ADMIN, {vol.Optional("limit", default=200): vol.Range(1, 1000)})
async def _log(hass, coordinator, connection, msg, role):
    return coordinator.store.data["log"][-msg["limit"] :]


@command("simulate", ROLE_VIEWER)
async def _simulate(hass, coordinator, connection, msg, role):
    return simulate(coordinator)


# ----------------------------------------------------------------------- day to day
@command("set_plan", ROLE_MEMBER, {vol.Required("plan"): vol.In([p.value for p in Plan])})
async def _set_plan(hass, coordinator, connection, msg, role):
    await coordinator.async_set_plan(
        Plan(msg["plan"]), source=PlanSource.MANUAL, by=connection.user.id
    )
    return {}


@command(
    "skip",
    ROLE_MEMBER,
    {
        vol.Required("kind"): vol.In(["zone", "device"]),
        vol.Required("item_id"): str,
        vol.Optional("skipped", default=True): bool,
        vol.Optional("behavior"): vol.In(["off", "none"]),
    },
)
async def _skip(hass, coordinator, connection, msg, role):
    setter = (
        coordinator.async_set_zone_skip
        if msg["kind"] == "zone"
        else coordinator.async_set_device_skip
    )
    await setter(
        msg["item_id"], msg["skipped"], behavior=msg.get("behavior"), by=connection.user.id
    )
    return {}


async def _checklist_changed(coordinator: ShabbatCoordinator) -> None:
    coordinator.store.schedule_save()
    await coordinator.async_checklist_changed()


def _item(coordinator: ShabbatCoordinator, uid: str) -> dict[str, Any]:
    for item in coordinator.store.data["checklist"]["items"]:
        if item["uid"] == uid:
            return item
    raise HomeAssistantError(f"Unknown checklist item {uid}")


@command("todo/add", ROLE_MEMBER, {vol.Required("summary"): vol.All(str, vol.Length(1, 200))})
async def _todo_add(hass, coordinator, connection, msg, role):
    coordinator.store.data["checklist"]["items"].append(
        {"uid": uuid.uuid4().hex, "summary": msg["summary"].strip(), "status": "needs_action"}
    )
    await _checklist_changed(coordinator)
    return {}


@command(
    "todo/update",
    ROLE_MEMBER,
    {
        vol.Required("uid"): str,
        vol.Optional("summary"): vol.All(str, vol.Length(1, 200)),
        vol.Optional("done"): bool,
    },
)
async def _todo_update(hass, coordinator, connection, msg, role):
    item = _item(coordinator, msg["uid"])
    if "summary" in msg:
        item["summary"] = msg["summary"].strip()
    if "done" in msg:
        item["status"] = "completed" if msg["done"] else "needs_action"
    await _checklist_changed(coordinator)
    return {}


@command("todo/delete", ROLE_ADMIN, {vol.Required("uid"): str})
async def _todo_delete(hass, coordinator, connection, msg, role):
    _item(coordinator, msg["uid"])
    items = coordinator.store.data["checklist"]["items"]
    coordinator.store.data["checklist"]["items"] = [i for i in items if i["uid"] != msg["uid"]]
    await _checklist_changed(coordinator)
    return {}


@command("todo/reorder", ROLE_ADMIN, {vol.Required("uids"): [str]})
async def _todo_reorder(hass, coordinator, connection, msg, role):
    items = {i["uid"]: i for i in coordinator.store.data["checklist"]["items"]}
    if set(msg["uids"]) != set(items) or len(msg["uids"]) != len(items):
        raise HomeAssistantError("The new order must list every item exactly once")
    coordinator.store.data["checklist"]["items"] = [items[uid] for uid in msg["uids"]]
    await _checklist_changed(coordinator)
    return {}


@command("todo/reset", ROLE_ADMIN)
async def _todo_reset(hass, coordinator, connection, msg, role):
    return {"completed": coordinator.reset_checklist("manual")}


# ----------------------------------------------------------------------- settings
@command(
    "set_settings",
    ROLE_ADMIN,
    {vol.Required("changes"): dict, vol.Optional("expected_revision"): int},
)
async def _set_settings(hass, coordinator, connection, msg, role):
    changes = dict(msg["changes"])
    unknown = set(changes) - set(DEFAULT_SETTINGS)
    if unknown:
        raise HomeAssistantError(f"Unknown settings {sorted(unknown)}")
    validate_melody_settings(changes)
    # lists of entities are stored by registry id, whatever form the page sent
    for key in LIST_OF_ENTITIES:
        if key in changes:
            if not isinstance(changes[key], list):
                raise HomeAssistantError(f"{key} must be a list")
            changes[key] = list(dict.fromkeys(registry_id(hass, value) for value in changes[key]))
    revision = await coordinator.async_update_settings(
        changes, expected_revision=msg.get("expected_revision")
    )
    coordinator.store.log("settings_by", user=connection.user.id, changes=sorted(msg["changes"]))
    return {"revision": revision}


@command("automation/list", ROLE_ADMIN)
async def _automation_list(hass, coordinator, connection, msg, role):
    """Every automation, for the "pause during Shabbat" picker: name, entity id, registry id."""
    registry = er.async_get(hass)
    result = []
    for entry in registry.entities.values():
        if entry.domain != "automation" or entry.disabled_by is not None:
            continue
        state = hass.states.get(entry.entity_id)
        name = (state.attributes.get("friendly_name") if state else None) or entry.name
        result.append(
            {
                "registry_id": entry.id,
                "entity_id": entry.entity_id,
                "name": name or entry.original_name or entry.entity_id,
                "state": state.state if state else "unavailable",
            }
        )
    return sorted(result, key=lambda item: item["name"].lower())


@command("order/set", ROLE_ADMIN, {vol.Required("order"): [str]})
async def _order_set(hass, coordinator, connection, msg, role):
    """Save the order of the clocks (all of them, as ``zone:<id>`` / ``device:<id>`` keys)."""
    known = set(clock_order(coordinator))
    wanted = list(dict.fromkeys(msg["order"]))
    unknown = [key for key in wanted if key not in known]
    if unknown:
        raise HomeAssistantError(f"Unknown clocks {unknown}")
    coordinator.store.data["clock_order"] = wanted
    coordinator.store.log("order_set", by=connection.user.id)
    coordinator.store.schedule_save()
    coordinator._publish()
    return {"order": clock_order(coordinator)}


@command("visibility/set", ROLE_ADMIN, {vol.Required("hidden"): [str]})
async def _visibility_set(hass, coordinator, connection, msg, role):
    """Choose which clocks the view page shows. Hiding a clock never stops it from working."""
    known = set(clock_order(coordinator))
    wanted = list(dict.fromkeys(msg["hidden"]))
    unknown = [key for key in wanted if key not in known]
    if unknown:
        raise HomeAssistantError(f"Unknown clocks {unknown}")
    coordinator.store.data["clock_hidden"] = wanted
    coordinator.store.log("visibility_set", by=connection.user.id, hidden=len(wanted))
    coordinator.store.schedule_save()
    coordinator._publish()
    return {"hidden": hidden_clocks(coordinator)}


@command("display/set", ROLE_ADMIN, {vol.Required("changes"): dict})
async def _display_set(hass, coordinator, connection, msg, role):
    current = display_prefs(coordinator)
    for key, value in msg["changes"].items():
        if key not in DISPLAY_CHOICES or value not in DISPLAY_CHOICES[key]:
            raise HomeAssistantError(f"Invalid display setting {key}={value!r}")
        current[key] = value
    coordinator.store.data["display"] = current
    coordinator.store.schedule_save()
    coordinator._publish()
    return current


@command("preflight", ROLE_ADMIN)
async def _preflight(hass, coordinator, connection, msg, role):
    return coordinator.run_preflight()


@command("away/preview", ROLE_ADMIN)
async def _away_preview(hass, coordinator, connection, msg, role):
    return coordinator.engine.away_preview()


# ----------------------------------------------------------------------- phones
@command("phone/list", ROLE_ADMIN)
async def _phone_list(hass, coordinator, connection, msg, role):
    return coordinator.store.data["phones"]


@command("phone/discover", ROLE_ADMIN)
async def _phone_discover(hass, coordinator, connection, msg, role):
    known = {p["id"] for p in coordinator.store.data["phones"]}
    return [p for p in discover_phones(hass) if p["id"] not in known]


@command("phone/save", ROLE_ADMIN, {vol.Required("phone"): dict})
async def _phone_save(hass, coordinator, connection, msg, role):
    phone = msg["phone"]
    if not phone.get("id") or not phone.get("name"):
        raise HomeAssistantError("A phone needs an id and a name")
    if phone.get("notify") and not NOTIFY_PATTERN.match(str(phone["notify"])):
        raise HomeAssistantError("notify must look like notify.<name>")
    phones = coordinator.store.data["phones"]
    for index, existing in enumerate(phones):
        if existing["id"] == phone["id"]:
            phones[index] = {**existing, **phone}
            break
    else:
        phones.append(phone)
    coordinator.store.log("phone_saved", phone=phone["id"], by=connection.user.id)
    coordinator.store.schedule_save()
    await coordinator.async_refresh()
    return {}


@command("phone/remove", ROLE_ADMIN, {vol.Required("phone_id"): str})
async def _phone_remove(hass, coordinator, connection, msg, role):
    phones = coordinator.store.data["phones"]
    coordinator.store.data["phones"] = [p for p in phones if p["id"] != msg["phone_id"]]
    coordinator.store.log("phone_removed", phone=msg["phone_id"], by=connection.user.id)
    coordinator.store.schedule_save()
    await coordinator.async_refresh()
    return {}


@command("phone/test_notify", ROLE_ADMIN, {vol.Required("phone_id"): str})
async def _phone_test(hass, coordinator, connection, msg, role):
    phone = coordinator.notifier.phone_by_id(msg["phone_id"])
    if phone is None:
        raise HomeAssistantError("Unknown phone")
    service = resolve_notify_service(hass, phone)
    if service is None:
        return {"sent": False}
    if not NOTIFY_PATTERN.match(service):
        return {"sent": False}
    await hass.services.async_call(
        "notify",
        service.partition(".")[2],
        {"title": "Shabbat Clock", "message": "Test"},
        blocking=True,
    )
    return {"sent": True}


# ----------------------------------------------------------------------- zones and lights
def _zone_payload(coordinator: ShabbatCoordinator, zone: Zone) -> dict[str, Any]:
    return {**zone.to_dict(), "rooms": coordinator.engine.rooms_of(zone.id)}


@command("zone/list", ROLE_ADMIN)
async def _zone_list(hass, coordinator, connection, msg, role):
    return [_zone_payload(coordinator, z) for z in coordinator.engine.zones.values()]


@command(
    "zone/save",
    ROLE_ADMIN,
    {
        vol.Optional("zone_id"): str,
        vol.Required("fields"): dict,
        vol.Optional("rooms"): [str],
        vol.Optional("expected_revision"): int,
        vol.Optional("allow_move", default=False): bool,
    },
)
async def _zone_save(hass, coordinator, connection, msg, role):
    engine = coordinator.engine
    if msg.get("zone_id"):
        zone = engine.update_zone(
            msg["zone_id"],
            msg["fields"],
            expected_revision=msg.get("expected_revision"),
            rooms=msg.get("rooms"),
            allow_move=msg["allow_move"],
        )
    else:
        zone = engine.create_zone(
            msg["fields"], rooms=msg.get("rooms"), allow_move=msg["allow_move"]
        )
    coordinator.store.log("zone_saved", zone=zone.id, by=connection.user.id)
    await coordinator.async_refresh()
    return _zone_payload(coordinator, zone)


@command("zone/delete", ROLE_ADMIN, {vol.Required("zone_id"): str})
async def _zone_delete(hass, coordinator, connection, msg, role):
    coordinator.engine.delete_zone(msg["zone_id"])
    coordinator.store.log("zone_deleted_by", zone=msg["zone_id"], by=connection.user.id)
    await coordinator.async_refresh()
    return {}


@command("zone/test", ROLE_ADMIN, {vol.Required("zone_id"): str})
async def _zone_test(hass, coordinator, connection, msg, role):
    return {"ran": await coordinator.async_run_now("zone", msg["zone_id"])}


@command("room/list", ROLE_ADMIN)
async def _room_list(hass, coordinator, connection, msg, role):
    engine = coordinator.engine
    areas = ar.async_get(hass)
    return [
        {"id": a.id, "name": a.name, "zone": engine.room_zone.get(a.id)}
        for a in sorted(areas.async_list_areas(), key=lambda a: a.name)
    ]


@command(
    "room/assign", ROLE_ADMIN, {vol.Required("room"): str, vol.Required("zone"): vol.Any(str, None)}
)
async def _room_assign(hass, coordinator, connection, msg, role):
    coordinator.engine.assign_room(msg["room"], msg["zone"])
    await coordinator.async_refresh()
    return {}


@command("light/list", ROLE_ADMIN)
async def _light_list(hass, coordinator, connection, msg, role):
    engine = coordinator.engine
    areas = ar.async_get(hass)
    result = []
    for light in engine.all_lights():
        area = areas.async_get_area(light.area_id) if light.area_id else None
        result.append(
            {
                "entity_id": light.entity_id,
                "registry_id": light.registry_id,
                "name": light.name,
                "room": area.name if area else None,
                "zone": engine.zone_of(light),
                "override": engine.light_override.get(light.registry_id, "__none__"),
            }
        )
    return result


@command(
    "light/assign",
    ROLE_ADMIN,
    {
        vol.Required("light"): str,
        vol.Required("zone"): vol.Any(str, None),
        vol.Optional("clear"): bool,
    },
)
async def _light_assign(hass, coordinator, connection, msg, role):
    light = registry_id(hass, msg["light"])
    coordinator.engine.set_light_override(light, UNASSIGNED if msg.get("clear") else msg["zone"])
    await coordinator.async_refresh()
    return {}


@command("light/identify", ROLE_ADMIN, {vol.Required("light"): str})
async def _light_identify(hass, coordinator, connection, msg, role):
    entity_id = er.async_get(hass).async_get(msg["light"])
    if entity_id is None:
        raise HomeAssistantError("Unknown light")
    await hass.services.async_call(
        "light", "turn_on", {"entity_id": msg["light"], "flash": "long"}, blocking=True
    )
    return {}


# ----------------------------------------------------------------------- devices
@command("device/list", ROLE_ADMIN)
async def _device_list(hass, coordinator, connection, msg, role):
    now = dt_util.utcnow()
    return [_device_view(coordinator, d, now) for d in coordinator.devices.devices.values()]


@command("device/discover", ROLE_ADMIN)
async def _device_discover(hass, coordinator, connection, msg, role):
    return coordinator.devices.discover()


@command("device/power_sensors", ROLE_ADMIN, {vol.Required("entity"): str})
async def _device_power_sensors(hass, coordinator, connection, msg, role):
    return coordinator.devices.power_sensors(registry_id(hass, msg["entity"]))


@command("device/suggest", ROLE_ADMIN, {vol.Required("entity"): str})
async def _device_suggest(hass, coordinator, connection, msg, role):
    return coordinator.devices.suggest_native(registry_id(hass, msg["entity"]))


@command(
    "device/save",
    ROLE_ADMIN,
    {
        vol.Optional("device_id"): str,
        vol.Required("fields"): dict,
        vol.Optional("expected_revision"): int,
    },
)
async def _device_save(hass, coordinator, connection, msg, role):
    fields = resolve_device_fields(hass, msg["fields"])
    safety = dict(fields.get("safety") or {})
    if safety.pop("ack_cycle", False) and fields.get("cycle"):
        # an administrator confirmed that the appliance runs on its own: record who and when
        safety["acks"] = [
            *safety.get("acks", []),
            {"by": connection.user.id, "at": dt_util.utcnow().isoformat()},
        ]
    if "safety" in fields:
        fields["safety"] = safety
    devices = coordinator.devices
    if msg.get("device_id"):
        device = devices.update_device(
            msg["device_id"], fields, expected_revision=msg.get("expected_revision")
        )
    else:
        device = devices.create_device(fields)
    coordinator.store.log("device_saved", device=device.id, by=connection.user.id)
    await coordinator.async_refresh()
    return device.to_dict()


@command("device/suggest_cycle", ROLE_ADMIN, {vol.Required("entity"): str})
async def _device_suggest_cycle(hass, coordinator, connection, msg, role):
    """A starting point for an appliance cycle from a vendor profile, when one fits."""
    from .profiles import suggest_cycle

    return {"suggestion": suggest_cycle(hass, registry_id(hass, msg["entity"]))}


@command("device/delete", ROLE_ADMIN, {vol.Required("device_id"): str})
async def _device_delete(hass, coordinator, connection, msg, role):
    coordinator.devices.delete_device(msg["device_id"])
    coordinator.store.log("device_deleted_by", device=msg["device_id"], by=connection.user.id)
    await coordinator.async_refresh()
    return {}


@command("device/test", ROLE_ADMIN, {vol.Required("device_id"): str})
async def _device_test(hass, coordinator, connection, msg, role):
    return {"ran": await coordinator.async_run_now("device", msg["device_id"])}


@command(
    "device/ack_auto_on",
    ROLE_ADMIN,
    {vol.Required("device_id"): str, vol.Required("max_continuous_on_minutes"): vol.Range(1, 720)},
)
async def _device_ack(hass, coordinator, connection, msg, role):
    """Record who allowed a restricted device to switch on by itself, and for how long."""
    device = coordinator.devices.get_device(msg["device_id"])
    if device is None:
        raise HomeAssistantError("Unknown device")
    safety = {
        **device.safety,
        "allow_auto_on": True,
        "max_continuous_on_minutes": msg["max_continuous_on_minutes"],
        "acks": [
            *device.safety.get("acks", []),
            {"by": connection.user.id, "at": dt_util.utcnow().isoformat()},
        ],
    }
    updated = coordinator.devices.update_device(msg["device_id"], {"safety": safety})
    return updated.to_dict()


# ----------------------------------------------------------------------- users
@command("me/set_language", ROLE_VIEWER, {vol.Required("language"): str})
async def _me_set_language(hass, coordinator, connection, msg, role):
    """Everyone chooses their own language for these pages and for their notifications."""
    await _check_language(hass, msg["language"])
    set_language_override(coordinator.store, connection.user.id, msg["language"])
    coordinator._publish()
    return {}


@command(
    "users/set_language",
    ROLE_ADMIN,
    {vol.Required("user"): str, vol.Required("language"): str},
)
async def _users_set_language(hass, coordinator, connection, msg, role):
    await _check_language(hass, msg["language"])
    set_language_override(coordinator.store, msg["user"], msg["language"])
    coordinator.store.log("language_set", user=msg["user"], by=connection.user.id)
    coordinator._publish()
    return {}


async def _check_language(hass: HomeAssistant, language: str) -> None:
    """A language is "auto" or one the pages are translated into."""
    if language != "auto" and language not in await async_available_languages(hass):
        raise LanguageError(f"No translation for {language!r}")


@command("users/list", ROLE_ADMIN)
async def _users_list(hass, coordinator, connection, msg, role):
    users = await access.async_list_users(hass, coordinator.store)
    for user in users:
        user["language"] = language_override(coordinator.store, user["id"]) or "auto"
    return {
        "users": users,
        "default_role": access.default_role(coordinator.store),
    }


@command(
    "users/set_role",
    ROLE_ADMIN,
    {
        vol.Required("user"): str,
        vol.Required("role"): vol.In([r for r in access.ROLES if r != access.ROLE_ADMIN]),
    },
)
async def _users_set_role(hass, coordinator, connection, msg, role):
    await access.async_set_role(
        hass, coordinator.store, msg["user"], msg["role"], by=connection.user.id
    )
    coordinator._publish()  # open pages notice and re-subscribe with the new role
    return {}


@command("users/set_default", ROLE_ADMIN, {vol.Required("role"): vol.In(list(access.ROLES))})
async def _users_set_default(hass, coordinator, connection, msg, role):
    access.set_default_role(coordinator.store, msg["role"])
    coordinator._publish()
    return {}


# ----------------------------------------------------------------------- export / import
EXPORT_VERSION = 1


@command("config/export", ROLE_ADMIN)
async def _config_export(hass, coordinator, connection, msg, role):
    store = coordinator.store
    return {
        "version": EXPORT_VERSION,
        "settings": dict(store.settings),
        "display": display_prefs(coordinator),
        "order": clock_order(coordinator),
        "hidden": hidden_clocks(coordinator),
        "zones": [z.to_dict() for z in coordinator.engine.zones.values()],
        "room_zone": dict(store.data["room_zone"]),
        "light_override": dict(store.data["light_override"]),
        "devices": [d.to_dict() for d in coordinator.devices.devices.values()],
        "checklist": [item["summary"] for item in store.data["checklist"]["items"]],
    }


@command("config/import", ROLE_ADMIN, {vol.Required("config"): dict})
async def _config_import(hass, coordinator, connection, msg, role):
    """Replace zones, devices, rooms, lights, settings, display and checklist.

    A bad file is refused as a whole. Rooms, lights and entities this house does not have
    are skipped and reported, so a file from another home still imports what it can.
    Phones and users are never exported or imported.
    """
    config = msg["config"]
    if config.get("version") != EXPORT_VERSION:
        raise HomeAssistantError("Unsupported export version")
    zones: dict[str, dict] = {}
    for raw in config.get("zones", []):
        fields = normalize_zone_fields(raw)
        zones[raw["id"]] = Zone(
            id=raw["id"], revision=int(raw.get("revision", 1)), **fields
        ).to_dict()
    room_zone = dict(config.get("room_zone", {}))
    if any(zone not in zones for zone in room_zone.values()):
        raise HomeAssistantError("A room points at a zone that is not in the file")
    overrides = dict(config.get("light_override", {}))
    if any(zone is not None and zone not in zones for zone in overrides.values()):
        raise HomeAssistantError("A light points at a zone that is not in the file")
    skipped: list[str] = []
    known_rooms = {area.id for area in ar.async_get(hass).async_list_areas()}
    registry = er.async_get(hass)
    for room in [r for r in room_zone if r not in known_rooms]:
        skipped.append(f"room:{room}")
        del room_zone[room]
    for light in [lt for lt in overrides if registry.entities.get_entry(lt) is None]:
        skipped.append(f"light:{light}")
        del overrides[light]
    devices: dict[str, dict] = {}
    for raw in config.get("devices", []):
        fields = normalize_device_fields(raw)
        if registry.entities.get_entry(fields["entity"]) is None:
            skipped.append(f"device:{raw['id']}")
            continue
        # Same checks as device/save. Acknowledgements are never imported: nobody in this
        # house gave them, so a device that needs one is skipped and must be set up again.
        fields["safety"] = {**fields["safety"], "acks": [], "allow_auto_on": False}
        try:
            fields = coordinator.devices._validate(fields, creating=True)
        except DeviceError:
            skipped.append(f"device:{raw['id']}")
            continue
        devices[raw["id"]] = Device(
            id=raw["id"], revision=int(raw.get("revision", 1)), **fields
        ).to_dict()
    settings = dict(config.get("settings", {}))
    unknown = set(settings) - set(DEFAULT_SETTINGS)
    if unknown:
        raise HomeAssistantError(f"Unknown settings {sorted(unknown)}")
    display = {**DISPLAY_DEFAULTS, **config.get("display", {})}
    for key, value in display.items():
        if key not in DISPLAY_CHOICES or value not in DISPLAY_CHOICES[key]:
            raise HomeAssistantError(f"Invalid display setting {key}={value!r}")

    store = coordinator.store
    store.data["zones"] = zones
    store.data["room_zone"] = room_zone
    store.data["light_override"] = overrides
    store.data["devices"] = devices
    if "checklist" in config:
        items = [str(text).strip() for text in config["checklist"] if str(text).strip()]
        store.data["checklist"]["items"] = [
            {"uid": uuid.uuid4().hex, "summary": text, "status": "needs_action"} for text in items
        ]
    store.data["clock_order"] = [
        key for key in config.get("order", []) if key.split(":", 1)[-1] in {*zones, *devices}
    ]
    store.data["clock_hidden"] = [
        key for key in config.get("hidden", []) if key.split(":", 1)[-1] in {*zones, *devices}
    ]
    store.data["display"] = display
    store.log("config_imported", by=connection.user.id, zones=len(zones), devices=len(devices))
    await coordinator.async_update_settings(settings)
    coordinator._publish()
    return {"zones": len(zones), "devices": len(devices), "skipped": skipped}
