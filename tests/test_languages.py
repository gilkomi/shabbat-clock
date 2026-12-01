"""A language belongs to a person: pages and notifications follow the user, not the device."""

from __future__ import annotations

import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.shabbat_clock import languages

from .conftest import at_helper as at
from .test_m2_notifications import Phones, start
from .test_websocket import api  # noqa: F401  (fixture)


async def set_profile_language(hass, user_id: str, language: str) -> None:
    from homeassistant.components.frontend.storage import async_user_store

    store = await async_user_store(hass, user_id)
    store.data["language"] = {"language": language}


async def test_override_beats_profile_beats_system(hass, jewish_calendar, freezer):
    phones = Phones(hass)
    c = await start(hass, jewish_calendar, freezer, at(30, 14), phones)
    user = await hass.auth.async_create_user("Dana", group_ids=["system-users"])
    hass.config.language = "en"
    assert await languages.async_user_language(hass, c.store, user.id) == "en"  # system
    await set_profile_language(hass, user.id, "fr")
    assert await languages.async_user_language(hass, c.store, user.id) == "fr"  # profile
    languages.set_language_override(c.store, user.id, "he")
    assert await languages.async_user_language(hass, c.store, user.id) == "he"  # chosen here
    languages.set_language_override(c.store, user.id, "auto")
    assert await languages.async_user_language(hass, c.store, user.id) == "fr"
    assert await languages.async_user_language(hass, c.store, None) == "en"
    with pytest.raises(languages.LanguageError):
        languages.set_language_override(c.store, user.id, "not a language")


async def test_a_phone_belongs_to_the_person_who_signed_in_on_it(hass, jewish_calendar, freezer):
    phones = Phones(hass)
    c = await start(hass, jewish_calendar, freezer, at(30, 14), phones)
    user = await hass.auth.async_create_user("Dana", group_ids=["system-users"])
    MockConfigEntry(
        domain="mobile_app", data={"device_name": "Gil", "user_id": user.id}
    ).add_to_hass(hass)
    gil = c.store.data["phones"][0]
    assert languages.phone_owner(hass, gil) == user.id
    assert languages.phone_owner(hass, {"name": "Unknown phone"}) is None
    assert languages.phone_owner(hass, {"user_id": "u-1"}) == "u-1"

    languages.set_language_override(c.store, user.id, "he")
    assert await languages.async_phone_language(hass, c.store, gil) == "he"
    gil["language"] = "en"  # an explicit setting on the phone itself still wins
    assert await languages.async_phone_language(hass, c.store, gil) == "en"


async def test_the_question_is_written_in_the_language_of_the_person(
    hass, jewish_calendar, freezer
):
    phones = Phones(hass)
    c = await start(hass, jewish_calendar, freezer, at(30, 14), phones)
    user = await hass.auth.async_create_user("Dana", group_ids=["system-users"])
    MockConfigEntry(
        domain="mobile_app", data={"device_name": "Gil", "user_id": user.id}
    ).add_to_hass(hass)
    languages.set_language_override(c.store, user.id, "he")
    phones.clear()
    await c.notifier.send_question(c.cycle)
    titles = {call.data["title"] for call in phones.gil}
    assert titles == {"שבת מתקרבת"}  # Gil's phone: Hebrew, because of its owner
    assert {call.data["title"] for call in phones.chen} == {"Shabbat is coming"}  # no owner: system


async def test_everyone_chooses_their_own_language_over_the_api(api, hass):  # noqa: F811
    state = (await api.send("viewer", "get_state"))["result"]
    assert state["ui_language"] is None and "he" in state["available_languages"]

    assert (await api.send("viewer", "me/set_language", language="he"))["success"]
    state = (await api.send("viewer", "get_state"))["result"]
    assert state["ui_language"] == "he"
    assert (await api.send("member", "get_state"))["result"]["ui_language"] is None  # only theirs

    assert (await api.send("viewer", "me/set_language", language="auto"))["success"]
    assert (await api.send("viewer", "get_state"))["result"]["ui_language"] is None
    bad = await api.send("viewer", "me/set_language", language="xx")
    assert bad["error"]["code"] == "invalid"
    assert (await api.send("none", "me/set_language", language="he"))["error"][
        "code"
    ] == "unauthorized"


async def test_only_an_administrator_sets_the_language_of_others(api, hass):  # noqa: F811
    member = api.users["member"].id
    denied = await api.send("member", "users/set_language", user=member, language="he")
    assert denied["error"]["code"] == "unauthorized"
    assert (await api.send("admin", "users/set_language", user=member, language="he"))["success"]
    listed = {u["id"]: u for u in (await api.send("admin", "users/list"))["result"]["users"]}
    assert listed[member]["language"] == "he"
    assert (await api.send("member", "get_state"))["result"]["ui_language"] == "he"
