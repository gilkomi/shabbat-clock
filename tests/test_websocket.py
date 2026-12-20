"""The WebSocket API: roles, validation, conflicts and the full set of commands."""

from __future__ import annotations

import pytest

from custom_components.shabbat_clock import access

from .conftest import at_helper as at
from .test_circuit_engine import House, go
from .test_device_engine import Gadgets, ac_attrs


async def client_for(hass, hass_ws_client, user):
    token = hass.auth.async_create_access_token(
        await hass.auth.async_create_refresh_token(user, "http://x")
    )
    return await hass_ws_client(hass, token)


class Setup:
    def __init__(self, c, admin, member, viewer, nobody, hass, hass_ws_client):
        self.c, self.users = c, {"admin": admin, "member": member, "viewer": viewer, "none": nobody}
        self.hass, self._ws = hass, hass_ws_client
        self.clients = {}

    async def ws(self, name):
        if name not in self.clients:
            self.clients[name] = await client_for(self.hass, self._ws, self.users[name])
        return self.clients[name]

    async def send(self, name, command, **data):
        client = await self.ws(name)
        await client.send_json_auto_id({"type": f"shabbat_clock/{command}", **data})
        return await client.receive_json()


@pytest.fixture
async def api(hass, hass_ws_client, jewish_calendar, freezer):
    c = await go(hass, jewish_calendar, freezer, at(30, 14))
    await hass.auth.async_create_user("owner", group_ids=["system-admin"])
    admin = await hass.auth.async_create_user("boss", group_ids=["system-admin"])
    people = {}
    for name in ("member", "viewer", "nobody"):
        people[name] = await hass.auth.async_create_user(name, group_ids=["system-users"])
        await access.async_set_role(
            hass, c.store, people[name].id, {"nobody": "none"}.get(name, name), by=None
        )
    return Setup(
        c, admin, people["member"], people["viewer"], people["nobody"], hass, hass_ws_client
    )


async def test_state_is_shaped_by_role(api):
    viewer = await api.send("viewer", "get_state")
    assert viewer["success"] and viewer["result"]["role"] == "viewer"
    assert "settings" not in viewer["result"]
    assert viewer["result"]["status"]["phase"] == "asking"
    admin = await api.send("admin", "get_state")
    assert admin["result"]["settings"]["dry_run"] is False
    assert admin["result"]["display"] == {"zero": "top", "direction": "cw", "grid_minutes": 15}
    assert admin["result"]["cycle"]["entry_at"]


async def test_no_role_means_no_access(api):
    for command in ("get_state", "simulate", "log_summary"):
        answer = await api.send("none", command)
        assert answer["success"] is False and answer["error"]["code"] == "unauthorized"


async def test_each_command_needs_its_role(api):
    cases = [
        ("viewer", "set_plan", {"plan": "away"}),
        ("viewer", "skip", {"kind": "zone", "item_id": "x"}),
        ("viewer", "todo/add", {"summary": "x"}),
        ("member", "set_settings", {"changes": {"dry_run": True}}),
        ("member", "zone/save", {"fields": {"name": "x"}}),
        ("member", "device/list", {}),
        ("member", "log", {}),
        ("member", "users/list", {}),
        ("member", "config/export", {}),
        ("member", "todo/delete", {"uid": "x"}),
        ("viewer", "phone/list", {}),
    ]
    for who, command, data in cases:
        answer = await api.send(who, command, **data)
        assert answer["success"] is False, (who, command)
        assert answer["error"]["code"] == "unauthorized", (who, command)
    assert api.c.plan.value == "unknown"


async def test_members_decide_and_skip(api):
    c = api.c
    c.engine.create_zone({"name": "Main"})
    assert (await api.send("member", "set_plan", plan="away"))["success"]
    assert c.plan.value == "away"
    assert (await api.send("member", "skip", kind="zone", item_id="main"))["success"]
    state = (await api.send("viewer", "get_state"))["result"]
    assert state["zones"][0]["skipped"] is True and state["zones"][0]["skip_behavior_now"] == "off"
    bad = await api.send("member", "skip", kind="zone", item_id="nope")
    assert bad["error"]["code"] == "invalid"
    assert (await api.send("member", "set_plan", plan="sometimes"))["success"] is False


async def test_settings_display_and_conflicts(api):
    revision = (await api.send("admin", "get_state"))["result"]["settings"]["revision"]
    ok = await api.send(
        "admin", "set_settings", changes={"ask_hours_before": 5}, expected_revision=revision
    )
    assert ok["success"] and api.c.store.settings["ask_hours_before"] == 5
    stale = await api.send(
        "admin", "set_settings", changes={"ask_hours_before": 6}, expected_revision=revision
    )
    assert stale["error"]["code"] == "conflict"
    unknown = await api.send("admin", "set_settings", changes={"nonsense": 1})
    assert unknown["error"]["code"] == "invalid"

    shown = await api.send("admin", "display/set", changes={"zero": "bottom", "direction": "ccw"})
    assert shown["result"] == {"zero": "bottom", "direction": "ccw", "grid_minutes": 15}
    assert (await api.send("admin", "display/set", changes={"zero": "left"}))["success"] is False
    assert (await api.send("viewer", "get_state"))["result"]["display"]["zero"] == "bottom"


async def test_zones_rooms_and_lights(api, hass):
    house = House(hass)
    made = await api.send(
        "admin",
        "zone/save",
        fields={"name": "Main", "on_ranges": [{"from": "17:00", "to": "01:00"}]},
        rooms=[house.living.id],
    )
    assert made["success"] and made["result"]["rooms"] == [house.living.id]
    zones = (await api.send("admin", "zone/list"))["result"]
    assert [z["id"] for z in zones] == ["main"]

    rooms = {r["id"]: r for r in (await api.send("admin", "room/list"))["result"]}
    assert rooms[house.living.id]["zone"] == "main" and rooms[house.kitchen.id]["zone"] is None
    assert (await api.send("admin", "room/assign", room=house.kitchen.id, zone="main"))["success"]

    lights = {
        light["entity_id"]: light for light in (await api.send("admin", "light/list"))["result"]
    }
    assert lights["light.kitchen"]["zone"] == "main"
    await api.send("admin", "zone/save", fields={"name": "Lamp"})
    assert (await api.send("admin", "light/assign", light="light.lamp", zone="lamp"))["success"]
    lights = {
        light["entity_id"]: light for light in (await api.send("admin", "light/list"))["result"]
    }
    assert lights["light.lamp"]["zone"] == "lamp"
    assert (await api.send("admin", "light/assign", light="light.lamp", zone=None, clear=True))[
        "success"
    ]

    stale = await api.send("admin", "zone/save", zone_id="main", fields={}, expected_revision=99)
    assert stale["error"]["code"] == "conflict"
    taken = await api.send(
        "admin", "zone/save", zone_id="lamp", fields={}, rooms=[house.kitchen.id]
    )
    assert taken["error"]["code"] == "invalid"  # the kitchen belongs to Main
    assert (await api.send("admin", "zone/test", zone_id="main"))["result"] == {"ran": True}
    assert (await api.send("admin", "zone/delete", zone_id="lamp"))["success"]
    assert (await api.send("admin", "zone/delete", zone_id="lamp"))["success"] is False


async def test_devices(api, hass):
    gadgets = Gadgets(hass)
    gadgets.add("climate", "salon", "off", **ac_attrs())
    gadgets.add("switch", "plate", "off")
    found = (await api.send("admin", "device/discover"))["result"]
    assert {i["entity_id"] for i in found} >= {"climate.salon", "switch.plate"}
    saved = await api.send(
        "admin",
        "device/save",
        fields={
            "name": "AC",
            "entity": "climate.salon",
            "windows": [
                {
                    "from": "20:00",
                    "to": "23:00",
                    "settings": {"hvac_mode": "cool", "temperature": 24},
                }
            ],
        },
    )
    assert saved["success"] and saved["result"]["revision"] == 1
    listed = (await api.send("admin", "device/list"))["result"]
    assert listed[0]["entity_id"] == "climate.salon"
    assert (await api.send("admin", "device/test", device_id="ac"))["result"] == {"ran": True}
    assert (await api.send("member", "skip", kind="device", item_id="ac"))["success"]

    plate = await api.send(
        "admin",
        "device/save",
        fields={"name": "Plate", "entity": "switch.plate", "safety": {"class": "heating"}},
    )
    acked = await api.send(
        "admin", "device/ack_auto_on", device_id=plate["result"]["id"], max_continuous_on_minutes=90
    )
    safety = acked["result"]["safety"]
    assert safety["allow_auto_on"] and safety["max_continuous_on_minutes"] == 90
    assert safety["acks"][0]["by"] == api.users["admin"].id
    bad = await api.send("admin", "device/save", fields={"name": "X", "entity": "light.lamp"})
    assert bad["error"]["code"] == "invalid"
    assert (await api.send("admin", "device/delete", device_id="ac"))["success"]


async def test_checklist_commands(api):
    await api.send("member", "todo/add", summary="Candles")
    items = (await api.send("viewer", "get_state"))["result"]["checklist"]
    uid = items[-1]["uid"]
    assert items[-1]["summary"] == "Candles" and items[-1]["done"] is False
    await api.send("member", "todo/update", uid=uid, done=True, summary="Candles!")
    items = (await api.send("viewer", "get_state"))["result"]["checklist"]
    assert items[-1] == {"uid": uid, "summary": "Candles!", "done": True}

    order = [i["uid"] for i in items]
    await api.send("admin", "todo/reorder", uids=list(reversed(order)))
    assert (await api.send("viewer", "get_state"))["result"]["checklist"][0]["uid"] == uid
    assert (await api.send("admin", "todo/reorder", uids=order[:2]))["success"] is False
    assert (await api.send("admin", "todo/delete", uid=uid))["success"]
    assert (await api.send("admin", "todo/delete", uid=uid))["success"] is False
    assert (await api.send("admin", "todo/reset"))["success"]


async def test_users_and_the_subscription_reauth(api, hass):
    client = await api.ws("viewer")
    await client.send_json_auto_id({"type": "shabbat_clock/subscribe"})
    assert (await client.receive_json())["success"]
    first = await client.receive_json()
    assert first["event"]["role"] == "viewer"

    listed = (await api.send("admin", "users/list"))["result"]
    names = {u["name"]: u for u in listed["users"]}
    assert names["boss"]["ha_admin"] and names["viewer"]["role"] == "viewer"
    assert (await api.send("admin", "users/set_role", user=api.users["admin"].id, role="none"))[
        "success"
    ] is False
    assert (await api.send("admin", "users/set_role", user=api.users["viewer"].id, role="member"))[
        "success"
    ]
    assert (await client.receive_json())["event"] == {"reauth": True}
    assert (await api.send("admin", "users/set_default", role="admin"))["success"] is False
    assert (await api.send("admin", "users/set_default", role="none"))["success"]


async def test_log_views(api):
    summary = (await api.send("viewer", "log_summary", limit=5))["result"]
    assert all(
        e["event"] in {"phase", "plan", "skip", "cycle_started"} | {"preflight"} for e in summary
    )
    full = (await api.send("admin", "log"))["result"]
    assert len(full) >= len(summary)


async def test_export_and_import_round_trip_and_reject_bad_files(api, hass):
    house = House(hass)
    await api.send("admin", "zone/save", fields={"name": "Main"}, rooms=[house.living.id])
    exported = (await api.send("admin", "config/export"))["result"]
    assert exported["version"] == 1 and exported["zones"][0]["id"] == "main"

    await api.send("admin", "zone/delete", zone_id="main")
    assert (await api.send("admin", "zone/list"))["result"] == []
    assert (await api.send("admin", "config/import", config=exported))["result"] == {
        "zones": 1,
        "devices": 0,
        "skipped": [],
    }
    zones = (await api.send("admin", "zone/list"))["result"]
    assert zones[0]["rooms"] == [house.living.id]

    broken = {**exported, "room_zone": {"x": "ghost"}}
    assert (await api.send("admin", "config/import", config=broken))["success"] is False
    assert (await api.send("admin", "config/import", config={**exported, "version": 9}))[
        "success"
    ] is False
    assert len((await api.send("admin", "zone/list"))["result"]) == 1  # nothing was half applied


async def test_preflight_simulate_and_away_preview(api, hass):
    House(hass)
    assert (await api.send("admin", "preflight"))["result"]["problems"] is not None
    assert (await api.send("viewer", "simulate"))["success"]
    assert "rooms" in (await api.send("admin", "away/preview"))["result"]


async def test_the_automation_picker_and_the_list_of_paused_automations(api, hass):
    from .test_suspend import make_automations

    ids = make_automations(hass, sync="on", other="off")
    hass.states.async_set("automation.sync", "on", {"friendly_name": "Toilet sync"})
    listed = (await api.send("admin", "automation/list"))["result"]
    by_entity = {item["entity_id"]: item for item in listed}
    assert by_entity["automation.sync"]["name"] == "Toilet sync"
    assert by_entity["automation.sync"]["registry_id"] == ids["sync"]
    assert (await api.send("viewer", "automation/list"))["error"]["code"] == "unauthorized"

    # entity ids are stored as registry ids, duplicates once
    saved = await api.send(
        "admin",
        "set_settings",
        changes={"suspend_automations": ["automation.sync", ids["sync"], "automation.other"]},
    )
    assert saved["success"]
    assert api.c.store.settings["suspend_automations"] == [ids["sync"], ids["other"]]
    bad = await api.send(
        "admin", "set_settings", changes={"suspend_automations": ["automation.nope"]}
    )
    assert bad["error"]["code"] == "invalid"
    assert (await api.send("admin", "set_settings", changes={"suspend_automations": "x"}))[
        "success"
    ] is False


async def test_the_order_of_the_clocks_is_saved_and_survives_changes(api, hass):
    gadgets = Gadgets(hass)
    gadgets.add("switch", "plug", "on")
    for name in ("Alpha", "Beta"):
        await api.send("admin", "zone/save", fields={"name": name})
    await api.send("admin", "device/save", fields={"name": "Plug", "entity": "switch.plug"})

    def order():
        return api.send("viewer", "get_state")

    default = (await order())["result"]["order"]
    assert default == ["zone:alpha", "zone:beta", "device:plug"]  # zones first, then devices

    moved = await api.send("admin", "order/set", order=["device:plug", "zone:beta", "zone:alpha"])
    assert moved["result"]["order"] == ["device:plug", "zone:beta", "zone:alpha"]
    assert (await order())["result"]["order"] == ["device:plug", "zone:beta", "zone:alpha"]

    # a clock added later goes to the end; a deleted one disappears from the order
    await api.send("admin", "zone/save", fields={"name": "Gamma"})
    assert (await order())["result"]["order"][-1] == "zone:gamma"
    await api.send("admin", "zone/delete", zone_id="beta")
    assert (await order())["result"]["order"] == ["device:plug", "zone:alpha", "zone:gamma"]

    # a partial list is completed, duplicates are ignored, unknown clocks are refused
    partial = await api.send("admin", "order/set", order=["zone:gamma", "zone:gamma"])
    assert partial["result"]["order"] == ["zone:gamma", "zone:alpha", "device:plug"]
    unknown = await api.send("admin", "order/set", order=["zone:ghost"])
    assert unknown["error"]["code"] == "invalid"
    for who in ("member", "viewer"):
        assert (await api.send(who, "order/set", order=[]))["error"]["code"] == "unauthorized"

    exported = (await api.send("admin", "config/export"))["result"]
    assert exported["order"] == ["zone:gamma", "zone:alpha", "device:plug"]
    await api.send("admin", "order/set", order=["device:plug"])
    await api.send("admin", "config/import", config=exported)
    assert (await order())["result"]["order"] == ["zone:gamma", "zone:alpha", "device:plug"]


async def test_clocks_can_be_hidden_from_the_view_without_stopping_them(api, hass):
    for name in ("Alpha", "Beta"):
        await api.send("admin", "zone/save", fields={"name": name})
    state = (await api.send("viewer", "get_state"))["result"]
    assert state["hidden"] == [] and len(state["zones"]) == 2  # nothing hidden by default

    saved = await api.send("admin", "visibility/set", hidden=["zone:beta", "zone:beta"])
    assert saved["result"]["hidden"] == ["zone:beta"]
    state = (await api.send("member", "get_state"))["result"]
    assert state["hidden"] == ["zone:beta"]
    assert {z["id"] for z in state["zones"]} == {"alpha", "beta"}  # still there, still running
    assert api.c.engine.get_zone("beta").enabled is True

    assert (await api.send("admin", "visibility/set", hidden=["zone:ghost"]))["error"][
        "code"
    ] == "invalid"
    for who in ("member", "viewer"):
        assert (await api.send(who, "visibility/set", hidden=[]))["error"]["code"] == "unauthorized"

    exported = (await api.send("admin", "config/export"))["result"]
    assert exported["hidden"] == ["zone:beta"]
    await api.send("admin", "visibility/set", hidden=[])
    await api.send("admin", "config/import", config=exported)
    assert (await api.send("viewer", "get_state"))["result"]["hidden"] == ["zone:beta"]
    await api.send("admin", "zone/delete", zone_id="beta")
    assert (await api.send("viewer", "get_state"))["result"][
        "hidden"
    ] == []  # forgotten with the clock


async def test_the_state_names_the_holiday_and_the_portion_when_the_calendar_has_them(api, hass):
    from homeassistant.helpers import entity_registry as er

    state = (await api.send("viewer", "get_state"))["result"]
    assert state["calendar"] == {"holiday": None, "parasha": None}

    registry = er.async_get(hass)
    for key, value in (("holiday", "Sukkot"), ("weekly_portion", "Chayei Sara")):
        entry = registry.async_get_or_create(
            "sensor", "jewish_calendar", key, translation_key=key, suggested_object_id=key
        )
        hass.states.async_set(entry.entity_id, value)
    state = (await api.send("viewer", "get_state"))["result"]
    assert state["calendar"] == {"holiday": "Sukkot", "parasha": "Chayei Sara"}

    hass.states.async_set("sensor.holiday", "")  # an empty holiday sensor means "no holiday today"
    state = (await api.send("viewer", "get_state"))["result"]
    assert state["calendar"]["holiday"] is None


async def test_idle_guard_goes_through_the_api_with_entity_ids(api, hass):
    gadgets = Gadgets(hass)
    gadgets.add("switch", "washer", "on")
    gadgets.add("sensor", "washer_power", "0", device_class="power")
    saved = await api.send(
        "admin",
        "device/save",
        fields={
            "name": "Washer",
            "entity": "switch.washer",
            "guard": {"idle_entity": "sensor.washer_power", "idle_below": 8},
        },
    )
    assert saved["success"], saved
    listed = (await api.send("admin", "device/list"))["result"]
    washer = next(d for d in listed if d["name"] == "Washer")
    assert washer["guard"]["idle_entity"] == "sensor.washer_power"
    assert washer["waiting_idle"] is False
    found = (await api.send("admin", "device/power_sensors", entity="switch.washer"))["result"]
    assert [s["entity_id"] for s in found] == ["sensor.washer_power"]


async def test_an_appliance_cycle_is_saved_with_who_acknowledged_it(api, hass):
    gadgets = Gadgets(hass)
    gadgets.add("button", "start", "unknown")
    gadgets.add("binary_sensor", "door", "off")
    found = (await api.send("admin", "device/discover"))["result"]
    button = next(i for i in found if i["entity_id"] == "button.start")
    assert button["adapter"] == "cycle" and button["default_safety"] == "appliance"

    fields = {
        "name": "Dishwasher",
        "entity": "button.start",
        "windows": [{"from": "20:30", "to": "22:30", "settings": {}}],
        "safety": {"ack_cycle": True},
        "cycle": {"ready_when": [{"entity": "binary_sensor.door", "state": "off"}]},
    }
    saved = await api.send("admin", "device/save", fields=fields)
    assert saved["success"], saved
    safety = saved["result"]["safety"]
    assert safety["acks"][0]["by"] == api.users["admin"].id and "ack_cycle" not in safety

    shown = (await api.send("admin", "device/list"))["result"][0]
    assert shown["cycle"]["ready_when"][0]["entity"] == "binary_sensor.door"
    assert shown["cycle_status"]["runs"] == []

    unacknowledged = await api.send(
        "admin", "device/save", fields={**fields, "safety": {}, "name": "Other"}
    )
    assert unacknowledged["success"] is False


async def test_a_vendor_profile_suggests_a_cycle_for_a_known_appliance(api, hass):
    from homeassistant.helpers import entity_registry as er
    from pytest_homeassistant_custom_component.common import MockConfigEntry

    owner = MockConfigEntry(domain="midea_ac_lan")
    owner.add_to_hass(hass)
    registry = er.async_get(hass)

    def add(domain: str, name: str, state: str, **attrs):
        item = registry.async_get_or_create(
            domain,
            "midea_ac_lan",
            f"midea_ac_lan.42_{name}",
            suggested_object_id=f"42_{name}",
            config_entry=owner,
        )
        hass.states.async_set(item.entity_id, state, attrs)
        return item

    start = add("button", "start", "unknown")
    add("switch", "power", "off")
    add("select", "program", "eco_wash", options=["eco_wash", "fast_wash"])
    add("binary_sensor", "door", "off")
    add("sensor", "status", "power_off")

    result = (await api.send("admin", "device/suggest_cycle", entity=start.entity_id))["result"]
    suggestion = result["suggestion"]
    assert suggestion["profile"] == "midea_ac_lan"
    cycle = suggestion["cycle"]
    assert [s["entity"] for s in cycle["prepare_steps"]] == ["switch.42_power", "select.42_program"]
    assert cycle["ready_when"][0] == {
        "entity": "binary_sensor.42_door",
        "state": "off",
        "label": "door_closed",
    }
    # the suggestion is a normal cycle: it can be saved as it is
    saved = await api.send(
        "admin",
        "device/save",
        fields={
            "name": "Dishwasher",
            "entity": start.entity_id,
            "windows": [{"from": "20:30", "to": "22:30", "settings": {"program": "eco_wash"}}],
            "safety": {"ack_cycle": True},
            "cycle": cycle,
        },
    )
    assert saved["success"], saved

    # an appliance no profile knows gets no suggestion
    other = registry.async_get_or_create("button", "other", "x_start", suggested_object_id="x")
    nothing = (await api.send("admin", "device/suggest_cycle", entity=other.entity_id))["result"]
    assert nothing["suggestion"] is None


async def test_admin_role_cannot_be_given_to_a_non_administrator(api, hass):
    viewer = api.users["viewer"]
    assert (await api.send("admin", "users/set_role", user=viewer.id, role="admin"))[
        "success"
    ] is False
    with pytest.raises(access.RoleError):
        await access.async_set_role(hass, api.c.store, viewer.id, "admin", by=None)
    # an "admin" role left in older stored data counts as member only
    api.c.store.data["users"]["roles"][viewer.id] = "admin"
    assert await access.async_role(hass, api.c.store, viewer.id) == "member"


async def test_phone_notify_must_be_a_notify_service(api, hass):
    bad = {"id": "p1", "name": "P", "notify": "lock.unlock"}
    assert (await api.send("admin", "phone/save", phone=bad))["success"] is False
    good = {"id": "p1", "name": "P", "notify": "notify.mobile_app_p"}
    assert (await api.send("admin", "phone/save", phone=good))["success"] is True


async def test_import_runs_devices_through_validation_and_drops_acks(api, hass):
    gadgets = Gadgets(hass)
    gadgets.add("switch", "plug", "on")
    await api.send("admin", "device/save", fields={"name": "Plug", "entity": "switch.plug"})
    exported = (await api.send("admin", "config/export"))["result"]
    exported["devices"][0]["safety"] = {
        **exported["devices"][0]["safety"],
        "allow_auto_on": True,
        "acks": [{"by": "someone-else", "at": "2026-01-01T00:00:00"}],
        "max_continuous_on_minutes": 30,
    }
    resp = await api.send("admin", "config/import", config=exported)
    assert resp["success"], resp
    result = resp["result"]
    assert result["devices"] == 1
    saved = api.c.store.data["devices"]["plug"]["safety"]
    assert saved["acks"] == [] and saved["allow_auto_on"] is False
