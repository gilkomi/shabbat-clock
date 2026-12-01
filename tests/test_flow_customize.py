"""The optional per-phone details step of the config flow."""

from __future__ import annotations

from homeassistant import config_entries
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.shabbat_clock.const import DOMAIN


async def test_customize_each_phone(hass: HomeAssistant, jewish_calendar) -> None:
    for name, os_name in (("Phone A", "Android"), ("Phone B", "iOS")):
        MockConfigEntry(
            domain="mobile_app", title=name, data={"device_name": name, "os_name": os_name}
        ).add_to_hass(hass)

    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"ask_hours_before": 3, "checklist_minutes_before": 30}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"phones": ["phone_a", "phone_b"], "customize": True}
    )
    assert result["step_id"] == "phone_details"
    assert result["description_placeholders"] == {"name": "Phone A"}

    # A bad notify name is rejected and the same form is shown again.
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {"notify": "not valid", "receive_notifications": True, "counts_for_presence": True},
    )
    assert result["errors"] == {"notify": "invalid_notify"}

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            "notify": "notify.custom_a",
            "device_tracker": "device_tracker.a",
            "extra_presence_entities": ["binary_sensor.wifi_a"],
            "receive_notifications": True,
            "counts_for_presence": False,
        },
    )
    assert result["step_id"] == "phone_details"
    assert result["description_placeholders"] == {"name": "Phone B"}

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            "notify": "notify.mobile_app_phone_b",
            "receive_notifications": False,
            "counts_for_presence": True,
        },
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    phones = {p["id"]: p for p in result["data"]["initial"]["phones"]}
    assert phones["phone_a"]["notify"] == "notify.custom_a"
    assert phones["phone_a"]["device_tracker"] == "device_tracker.a"
    assert phones["phone_a"]["extra_presence_entities"] == ["binary_sensor.wifi_a"]
    assert phones["phone_a"]["counts_for_presence"] is False
    assert phones["phone_b"]["receive_notifications"] is False
    assert phones["phone_b"]["os"] == "iOS"
