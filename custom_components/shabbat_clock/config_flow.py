"""Config flow: confirm defaults, choose phones, optionally adjust each one (spec section 4)."""

from __future__ import annotations

import re
from typing import Any

import voluptuous as vol
from homeassistant.config_entries import ConfigFlow, ConfigFlowResult
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import selector

from .const import (
    CONF_ASK_HOURS_BEFORE,
    CONF_CHECKLIST_MINUTES_BEFORE,
    DEFAULT_SETTINGS,
    DOMAIN,
    JC_PLATFORM,
)
from .phones import discover_phones

CONF_PHONES = "phones"
CONF_CUSTOMIZE = "customize"
CONF_NOTIFY = "notify"
CONF_TRACKER = "device_tracker"
CONF_EXTRA = "extra_presence_entities"
CONF_RECEIVE = "receive_notifications"
CONF_COUNTS = "counts_for_presence"

NOTIFY_PATTERN = re.compile(r"^notify\.[a-z0-9_]+$")


class ShabbatClockConfigFlow(ConfigFlow, domain=DOMAIN):
    """Handle the initial setup."""

    VERSION = 1

    def __init__(self) -> None:
        self._settings: dict[str, Any] = {}
        self._discovered: list[dict[str, Any]] = []
        self._chosen: list[dict[str, Any]] = []
        self._queue: list[dict[str, Any]] = []

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Check prerequisites and ask for the two timing defaults."""
        if not self.hass.config_entries.async_entries(JC_PLATFORM):
            return self.async_abort(reason="jewish_calendar_missing")

        if user_input is not None:
            self._settings = {
                CONF_ASK_HOURS_BEFORE: user_input[CONF_ASK_HOURS_BEFORE],
                CONF_CHECKLIST_MINUTES_BEFORE: user_input[CONF_CHECKLIST_MINUTES_BEFORE],
            }
            self._discovered = discover_phones(self.hass)
            return await self.async_step_phones()

        schema = vol.Schema(
            {
                vol.Required(
                    CONF_ASK_HOURS_BEFORE, default=DEFAULT_SETTINGS[CONF_ASK_HOURS_BEFORE]
                ): vol.All(vol.Coerce(float), vol.Range(min=1, max=24)),
                vol.Required(
                    CONF_CHECKLIST_MINUTES_BEFORE,
                    default=DEFAULT_SETTINGS[CONF_CHECKLIST_MINUTES_BEFORE],
                ): vol.All(vol.Coerce(int), vol.Range(min=5, max=180)),
            }
        )
        return self.async_show_form(step_id="user", data_schema=schema)

    async def async_step_phones(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Choose the phones that receive the questions and count for presence."""
        options = {phone["id"]: phone["name"] for phone in self._discovered}

        if user_input is not None:
            self._chosen = [
                phone for phone in self._discovered if phone["id"] in user_input[CONF_PHONES]
            ]
            if user_input.get(CONF_CUSTOMIZE) and self._chosen:
                self._queue = list(self._chosen)
                return await self.async_step_phone_details()
            return self._create()

        schema = vol.Schema(
            {
                vol.Required(CONF_PHONES, default=list(options)): cv.multi_select(options),
                vol.Optional(CONF_CUSTOMIZE, default=False): bool,
            }
        )
        return self.async_show_form(
            step_id="phones",
            data_schema=schema,
            description_placeholders={"count": str(len(options))},
        )

    async def async_step_phone_details(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Adjust the detected details of one phone (repeated for each chosen phone)."""
        phone = self._queue[0]
        errors: dict[str, str] = {}

        if user_input is not None:
            if not NOTIFY_PATTERN.match(user_input[CONF_NOTIFY]):
                errors[CONF_NOTIFY] = "invalid_notify"
            else:
                phone[CONF_NOTIFY] = user_input[CONF_NOTIFY]
                phone[CONF_TRACKER] = user_input.get(CONF_TRACKER)
                phone[CONF_EXTRA] = user_input.get(CONF_EXTRA, [])
                phone[CONF_RECEIVE] = user_input[CONF_RECEIVE]
                phone[CONF_COUNTS] = user_input[CONF_COUNTS]
                self._queue.pop(0)
                if self._queue:
                    return await self.async_step_phone_details()
                return self._create()

        schema = vol.Schema(
            {
                vol.Required(CONF_NOTIFY, default=phone[CONF_NOTIFY]): str,
                vol.Optional(
                    CONF_TRACKER, description={"suggested_value": phone.get(CONF_TRACKER)}
                ): selector.EntitySelector(selector.EntitySelectorConfig(domain="device_tracker")),
                vol.Optional(
                    CONF_EXTRA, description={"suggested_value": phone.get(CONF_EXTRA, [])}
                ): selector.EntitySelector(
                    selector.EntitySelectorConfig(
                        domain=["binary_sensor", "device_tracker", "person", "sensor"],
                        multiple=True,
                    )
                ),
                vol.Required(CONF_RECEIVE, default=phone[CONF_RECEIVE]): bool,
                vol.Required(CONF_COUNTS, default=phone[CONF_COUNTS]): bool,
            }
        )
        return self.async_show_form(
            step_id="phone_details",
            data_schema=schema,
            errors=errors,
            description_placeholders={"name": phone["name"]},
        )

    def _create(self) -> ConfigFlowResult:
        return self.async_create_entry(
            title="Shabbat Clock",
            data={"initial": {"settings": self._settings, "phones": self._chosen}},
        )
