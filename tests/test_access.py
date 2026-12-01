"""Roles are enforced on services and on entities, whatever door the request comes through."""

from __future__ import annotations

import pytest
from homeassistant.auth.models import User
from homeassistant.core import Context
from homeassistant.exceptions import Unauthorized

from custom_components.shabbat_clock import access

from .conftest import at_helper as at
from .test_circuit_engine import go


async def make_user(hass, name: str) -> User:
    return await hass.auth.async_create_user(name, group_ids=["system-users"])


async def as_user(hass, user, domain, service, data, *, response=False):
    return await hass.services.async_call(
        domain,
        service,
        data,
        blocking=True,
        context=Context(user_id=user.id) if user else None,
        return_response=response,
    )


async def setup(hass, jewish_calendar, freezer):
    c = await go(hass, jewish_calendar, freezer, at(30, 14))
    await hass.auth.async_create_user("owner", group_ids=["system-admin"])  # the first user owns HA
    users = {name: await make_user(hass, name) for name in ("member", "viewer", "nobody")}
    for name, role in (("member", "member"), ("viewer", "viewer"), ("nobody", "none")):
        await access.async_set_role(hass, c.store, users[name].id, role, by=None)
    admin = await hass.auth.async_create_user("boss", group_ids=["system-admin"])
    return c, users, admin


async def test_roles_are_resolved_from_ha_and_the_store(hass, jewish_calendar, freezer):
    c, users, admin = await setup(hass, jewish_calendar, freezer)
    role = access.async_role
    assert await role(hass, c.store, None) == "admin"  # automations and the system
    assert await role(hass, c.store, admin.id) == "admin"
    assert await role(hass, c.store, users["member"].id) == "member"
    stranger = await make_user(hass, "new")
    assert await role(hass, c.store, stranger.id) == "viewer"  # the default
    access.set_default_role(c.store, "none")
    assert await role(hass, c.store, stranger.id) == "none"
    assert await role(hass, c.store, "no-such-user") == "none"


async def test_administrators_and_yourself_cannot_be_changed(hass, jewish_calendar, freezer):
    c, users, admin = await setup(hass, jewish_calendar, freezer)
    with pytest.raises(access.RoleError):
        await access.async_set_role(hass, c.store, admin.id, "none", by=users["member"].id)
    with pytest.raises(access.RoleError):  # yourself
        await access.async_set_role(
            hass, c.store, users["member"].id, "viewer", by=users["member"].id
        )
    with pytest.raises(access.RoleError):
        await access.async_set_role(hass, c.store, users["viewer"].id, "emperor", by=admin.id)
    with pytest.raises(access.RoleError):
        access.set_default_role(c.store, "admin")
    listed = {u["name"]: u for u in await access.async_list_users(hass, c.store)}
    assert listed["boss"]["ha_admin"] is True and listed["viewer"]["role"] == "viewer"


async def test_services_by_role(hass, jewish_calendar, freezer):
    c, users, admin = await setup(hass, jewish_calendar, freezer)
    plan = {"plan": "away"}

    with pytest.raises(Unauthorized):
        await as_user(hass, users["viewer"], "shabbat_clock", "set_plan", plan)
    with pytest.raises(Unauthorized):
        await as_user(hass, users["nobody"], "shabbat_clock", "set_plan", plan)
    await as_user(hass, users["member"], "shabbat_clock", "set_plan", plan)
    assert c.plan.value == "away"
    await as_user(hass, None, "shabbat_clock", "set_plan", {"plan": "home"})  # an automation
    assert c.plan.value == "home"

    # looking is for viewers; changing the configuration is for administrators
    await as_user(hass, users["viewer"], "shabbat_clock", "simulate", {}, response=True)
    with pytest.raises(Unauthorized):
        await as_user(hass, users["nobody"], "shabbat_clock", "simulate", {}, response=True)
    for service, data in (
        ("run_preflight", {}),
        ("save_zone", {"fields": {"name": "X"}}),
        ("reset_checklist", {}),
        ("discover_devices", {}),
    ):
        with pytest.raises(Unauthorized):
            await as_user(
                hass,
                users["member"],
                "shabbat_clock",
                service,
                data,
                response=service in ("run_preflight", "discover_devices"),
            )
    await as_user(
        hass, admin, "shabbat_clock", "save_zone", {"fields": {"name": "X"}}, response=True
    )


async def test_the_plan_entity_follows_the_same_rules(hass, jewish_calendar, freezer):
    c, users, _admin = await setup(hass, jewish_calendar, freezer)
    call = {"entity_id": "select.shabbat_clock_plan", "option": "away"}
    with pytest.raises(Unauthorized):
        await as_user(hass, users["viewer"], "select", "select_option", call)
    await as_user(hass, users["member"], "select", "select_option", call)
    assert c.plan.value == "away"


async def test_settings_entities_are_for_administrators(hass, jewish_calendar, freezer):
    c, users, admin = await setup(hass, jewish_calendar, freezer)
    dry = {"entity_id": "switch.shabbat_clock_dry_run"}
    with pytest.raises(Unauthorized):
        await as_user(hass, users["member"], "switch", "turn_on", dry)
    await as_user(hass, admin, "switch", "turn_on", dry)
    assert c.store.settings["dry_run"] is True
    number = {"entity_id": "number.shabbat_clock_entry_offset", "value": 5}
    with pytest.raises(Unauthorized):
        await as_user(hass, users["member"], "number", "set_value", number)
    await as_user(hass, admin, "number", "set_value", number)


async def test_the_checklist_entity_follows_the_roles(hass, jewish_calendar, freezer):
    _c, users, admin = await setup(hass, jewish_calendar, freezer)
    todo = "todo.shabbat_clock_checklist"
    with pytest.raises(Unauthorized):
        await as_user(hass, users["viewer"], "todo", "add_item", {"entity_id": todo, "item": "x"})
    await as_user(hass, users["member"], "todo", "add_item", {"entity_id": todo, "item": "x"})
    with pytest.raises(Unauthorized):
        await as_user(
            hass, users["member"], "todo", "remove_item", {"entity_id": todo, "item": "x"}
        )
    await as_user(hass, admin, "todo", "remove_item", {"entity_id": todo, "item": "x"})


async def test_skips_are_for_members(hass, jewish_calendar, freezer):
    c, users, _admin = await setup(hass, jewish_calendar, freezer)
    c.engine.create_zone({"name": "Main"})
    data = {"zone": "main", "skipped": True}
    with pytest.raises(Unauthorized):
        await as_user(hass, users["viewer"], "shabbat_clock", "skip_circuit", data)
    await as_user(hass, users["member"], "shabbat_clock", "skip_circuit", data)
    assert c.is_zone_skipped("main")
    assert any(e["event"] == "denied" for e in c.store.data["log"])
