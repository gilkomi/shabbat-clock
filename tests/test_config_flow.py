"""Config flow tests."""

from __future__ import annotations

from homeassistant import config_entries
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.shabbat_clock.const import DOMAIN


async def test_aborts_without_jewish_calendar(hass: HomeAssistant) -> None:
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "jewish_calendar_missing"


async def test_full_flow_creates_entry(hass: HomeAssistant, jewish_calendar) -> None:
    mobile = MockConfigEntry(
        domain="mobile_app",
        title="Gil phone",
        data={"device_name": "Gil Phone", "os_name": "Android"},
    )
    mobile.add_to_hass(hass)

    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "user"

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"ask_hours_before": 4, "checklist_minutes_before": 20}
    )
    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "phones"

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"phones": ["gil_phone"]}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    initial = result["data"]["initial"]
    assert initial["settings"] == {"ask_hours_before": 4.0, "checklist_minutes_before": 20}
    assert [p["id"] for p in initial["phones"]] == ["gil_phone"]
    assert initial["phones"][0]["notify"] == "notify.mobile_app_gil_phone"
    assert initial["phones"][0]["os"] == "Android"


async def test_single_instance(hass: HomeAssistant, jewish_calendar) -> None:
    MockConfigEntry(domain=DOMAIN).add_to_hass(hass)
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "single_instance_allowed"
