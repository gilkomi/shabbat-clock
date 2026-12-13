"""Adapters: how each kind of entity is configured, operated and verified (spec 10א.7).

One adapter per entity *domain family*. An adapter turns a window's ``settings`` into a
short list of Home Assistant service calls, and says how to tell from the entity's state
that the settings took. Nothing here knows a manufacturer: a settings key is only offered
or accepted if it is something Home Assistant itself defines for that kind of entity.
"""

from __future__ import annotations

import math
from collections.abc import Callable, Mapping
from dataclasses import dataclass, field
from typing import Any

from homeassistant.core import State

ServiceCallSpec = tuple[str, str, dict[str, Any]]

# Never controlled by this integration, whatever the user asks (spec 10א.2).
BLOCKED_DOMAINS = frozenset({"siren", "camera", "notify", "event", "update", "remote"})

TEMPERATURE_TOLERANCE = 0.5
COVER_TOLERANCE = 3


class SettingsError(ValueError):
    """The settings do not fit this kind of entity."""


@dataclass
class Command:
    """What to send for one transition, and how to check it worked."""

    calls: list[ServiceCallSpec]
    verify: Callable[[State | None], bool]
    # How many verify periods to wait before giving up on one attempt (slow movers).
    wait_steps: int = 1
    description: str = ""


@dataclass
class Adapter:
    """Base class: subclasses define the keys they understand and how to act on them."""

    name: str = ""
    domains: tuple[str, ...] = ()
    keys: frozenset[str] = frozenset()
    default_safety: str = "none"
    off_settings: dict[str, Any] = field(default_factory=dict)

    def entity_domain(self, entity_id: str) -> str:
        return entity_id.split(".", 1)[0]

    # -- validation ---------------------------------------------------------------
    def validate(self, settings: Mapping[str, Any], state: State | None) -> None:
        unknown = set(settings) - self.keys
        if unknown:
            raise SettingsError(f"{self.name}: unsupported settings {sorted(unknown)}")
        self.check(settings, state.attributes if state is not None else {})

    def check(self, settings: Mapping[str, Any], attrs: Mapping[str, Any]) -> None:
        """Adapter specific checks against what the entity reports (may be empty)."""

    # -- operation ----------------------------------------------------------------
    def build(
        self,
        entity_id: str,
        state: State | None,
        settings: Mapping[str, Any],
        context: Mapping[str, Any],
    ) -> Command | None:
        raise NotImplementedError


def _choice(label: str, value: Any, allowed: Any) -> None:
    if allowed and value not in allowed:
        raise SettingsError(f"{label} {value!r} is not one of {list(allowed)}")


def _near(actual: Any, expected: float, tolerance: float) -> bool:
    try:
        return math.fabs(float(actual) - float(expected)) <= tolerance
    except (TypeError, ValueError):
        return False


# ----------------------------------------------------------------------- on / off
class OnOffAdapter(Adapter):
    def __init__(self) -> None:
        super().__init__(
            name="onoff",
            domains=("switch", "input_boolean"),
            keys=frozenset({"on"}),
            off_settings={"on": False},
        )

    def build(self, entity_id, state, settings, context):
        on = bool(settings.get("on", True))
        domain = self.entity_domain(entity_id)
        service = "turn_on" if on else "turn_off"
        return Command(
            [(domain, service, {"entity_id": entity_id})],
            lambda s: s is not None and s.state == ("on" if on else "off"),
            description=service,
        )


# ----------------------------------------------------------------------- fan
class FanAdapter(Adapter):
    def __init__(self) -> None:
        super().__init__(
            name="fan",
            domains=("fan",),
            keys=frozenset({"on", "percentage", "preset_mode", "direction", "oscillating"}),
            off_settings={"on": False},
        )

    def check(self, settings, attrs):
        if "percentage" in settings and not 0 <= settings["percentage"] <= 100:
            raise SettingsError("percentage must be between 0 and 100")
        if "preset_mode" in settings:
            _choice("preset_mode", settings["preset_mode"], attrs.get("preset_modes"))

    def build(self, entity_id, state, settings, context):
        if not settings.get("on", True):
            return Command(
                [("fan", "turn_off", {"entity_id": entity_id})],
                lambda s: s is not None and s.state == "off",
                description="turn_off",
            )
        calls: list[ServiceCallSpec] = []
        data: dict[str, Any] = {"entity_id": entity_id}
        for key in ("percentage", "preset_mode"):
            if key in settings:
                data[key] = settings[key]
        calls.append(("fan", "turn_on", data))
        if "direction" in settings:
            calls.append(
                (
                    "fan",
                    "set_direction",
                    {"entity_id": entity_id, "direction": settings["direction"]},
                )
            )
        if "oscillating" in settings:
            calls.append(
                (
                    "fan",
                    "oscillate",
                    {"entity_id": entity_id, "oscillating": bool(settings["oscillating"])},
                )
            )

        def verify(s: State | None) -> bool:
            if s is None or s.state != "on":
                return False
            if "percentage" in settings and not _near(
                s.attributes.get("percentage"), settings["percentage"], 1
            ):
                return False
            return not (
                "preset_mode" in settings
                and s.attributes.get("preset_mode") != settings["preset_mode"]
            )

        return Command(calls, verify, description="turn_on")


# ----------------------------------------------------------------------- climate
class ClimateAdapter(Adapter):
    def __init__(self) -> None:
        super().__init__(
            name="climate",
            domains=("climate",),
            keys=frozenset(
                {
                    "hvac_mode",
                    "temperature",
                    "target_temp_low",
                    "target_temp_high",
                    "fan_mode",
                    "preset_mode",
                    "swing_mode",
                    "target_humidity",
                }
            ),
            off_settings={"hvac_mode": "off"},
        )

    def check(self, settings, attrs):
        if "hvac_mode" in settings:
            _choice("hvac_mode", settings["hvac_mode"], attrs.get("hvac_modes"))
        for key in ("temperature", "target_temp_low", "target_temp_high"):
            if key not in settings:
                continue
            low, high = attrs.get("min_temp"), attrs.get("max_temp")
            if low is not None and high is not None and not low <= settings[key] <= high:
                raise SettingsError(f"{key} must be between {low} and {high}")
        if "temperature" in settings and (
            "target_temp_low" in settings or "target_temp_high" in settings
        ):
            raise SettingsError("use either temperature or a low / high pair")
        for key, listing in (
            ("fan_mode", "fan_modes"),
            ("preset_mode", "preset_modes"),
            ("swing_mode", "swing_modes"),
        ):
            if key in settings:
                _choice(key, settings[key], attrs.get(listing))

    def build(self, entity_id, state, settings, context):
        calls: list[ServiceCallSpec] = []
        mode = settings.get("hvac_mode")
        temperature_keys = {
            k: settings[k]
            for k in ("temperature", "target_temp_low", "target_temp_high")
            if k in settings
        }
        if mode == "off" or not temperature_keys:
            if mode is not None:
                calls.append(
                    ("climate", "set_hvac_mode", {"entity_id": entity_id, "hvac_mode": mode})
                )
        else:
            # one command carries the mode and the temperature together
            data = {"entity_id": entity_id, **temperature_keys}
            if mode is not None:
                data["hvac_mode"] = mode
            calls.append(("climate", "set_temperature", data))
        if mode != "off":
            for key, service in (
                ("fan_mode", "set_fan_mode"),
                ("preset_mode", "set_preset_mode"),
                ("swing_mode", "set_swing_mode"),
                ("target_humidity", "set_humidity"),
            ):
                if key in settings:
                    argument = "humidity" if key == "target_humidity" else key
                    calls.append(
                        ("climate", service, {"entity_id": entity_id, argument: settings[key]})
                    )
        if not calls:
            return None

        def verify(s: State | None) -> bool:
            if s is None or s.state in ("unavailable", "unknown"):
                return False
            if mode is not None and s.state != mode:
                return False
            if mode == "off":
                return True
            for key, expected in temperature_keys.items():
                attribute = "temperature" if key == "temperature" else key
                if not _near(s.attributes.get(attribute), expected, TEMPERATURE_TOLERANCE):
                    return False
            return all(
                s.attributes.get(key) == settings[key]
                for key in ("fan_mode", "preset_mode", "swing_mode")
                if key in settings
            )

        return Command(calls, verify, description=f"climate {mode or 'settings'}")


# ----------------------------------------------------------------------- cover
def _state_reached(state: State | None, wanted: str) -> bool:
    """Is the cover really fully open / fully closed?

    A shutter parked at 17% reports the state "open", so the state alone would make a wanted
    "open" look done. When the cover reports a position, "open" means 100% and "closed" 0%.
    """
    if state is None or state.state in ("opening", "closing", "unavailable", "unknown"):
        return False
    label = "open" if wanted == "open" else "closed"
    position = state.attributes.get("current_position")
    if position is None:
        return state.state == label
    return _near(position, 100 if wanted == "open" else 0, COVER_TOLERANCE)


class CoverAdapter(Adapter):
    def __init__(self) -> None:
        super().__init__(
            name="cover",
            domains=("cover",),
            keys=frozenset({"position", "tilt_position", "state"}),
            default_safety="motion",
            off_settings={"state": "closed"},
        )

    def check(self, settings, attrs):
        for key in ("position", "tilt_position"):
            if key in settings and not 0 <= settings[key] <= 100:
                raise SettingsError(f"{key} must be between 0 and 100")
        if "state" in settings and settings["state"] not in ("open", "closed"):
            raise SettingsError("state must be open or closed")
        if "state" in settings and "position" in settings:
            raise SettingsError("use either state or position")

    def build(self, entity_id, state, settings, context):
        attrs = state.attributes if state is not None else {}
        wanted_state = settings.get("state")
        position = settings.get("position")
        tilt = settings.get("tilt_position")
        calls: list[ServiceCallSpec] = []
        in_place = True
        if wanted_state is not None and not _state_reached(state, wanted_state):
            in_place = False
            service = "open_cover" if wanted_state == "open" else "close_cover"
            calls.append(("cover", service, {"entity_id": entity_id}))
        if position is not None and not _near(
            attrs.get("current_position"), position, COVER_TOLERANCE
        ):
            in_place = False
            calls.append(
                (
                    "cover",
                    "set_cover_position",
                    {"entity_id": entity_id, "position": int(position)},
                )
            )
        if tilt is not None and not _near(
            attrs.get("current_tilt_position"), tilt, COVER_TOLERANCE
        ):
            in_place = False
            calls.append(
                (
                    "cover",
                    "set_cover_tilt_position",
                    {"entity_id": entity_id, "tilt_position": int(tilt)},
                )
            )
        if in_place:
            return None  # already there: no command (spec 10א.9)

        def verify(s: State | None) -> bool:
            if s is None or s.state in ("opening", "closing", "unavailable", "unknown"):
                return False
            if wanted_state is not None and not _state_reached(s, wanted_state):
                return False
            if position is not None and not _near(
                s.attributes.get("current_position"), position, COVER_TOLERANCE
            ):
                return False
            return not (
                tilt is not None
                and not _near(s.attributes.get("current_tilt_position"), tilt, COVER_TOLERANCE)
            )

        return Command(calls, verify, wait_steps=20, description="cover")


# ----------------------------------------------------------------------- media player
class MediaAdapter(Adapter):
    def __init__(self) -> None:
        super().__init__(
            name="media",
            domains=("media_player",),
            keys=frozenset({"on", "volume_level", "muted"}),
            off_settings={"on": False},
        )

    def check(self, settings, attrs):
        if "volume_level" in settings and not 0 <= settings["volume_level"] <= 1:
            raise SettingsError("volume_level must be between 0 and 1")
        if settings.get("on") is True:
            raise SettingsError("media players are only ever switched off")

    def build(self, entity_id, state, settings, context):
        if settings.get("on", False) is False:
            return Command(
                [("media_player", "turn_off", {"entity_id": entity_id})],
                lambda s: s is not None and s.state in ("off", "standby"),
                description="turn_off",
            )
        calls: list[ServiceCallSpec] = []
        if "volume_level" in settings:
            calls.append(
                (
                    "media_player",
                    "volume_set",
                    {"entity_id": entity_id, "volume_level": settings["volume_level"]},
                )
            )
        if "muted" in settings:
            calls.append(
                (
                    "media_player",
                    "volume_mute",
                    {"entity_id": entity_id, "is_volume_muted": bool(settings["muted"])},
                )
            )
        return Command(calls, lambda s: s is not None, description="media")


# ----------------------------------------------------------------------- scene / script
class ActivationAdapter(Adapter):
    def __init__(self) -> None:
        super().__init__(
            name="activation",
            domains=("scene", "script"),
            keys=frozenset({"activate", "variables"}),
            off_settings={},
        )

    def build(self, entity_id, state, settings, context):
        if not settings.get("activate", False):
            return None
        domain = self.entity_domain(entity_id)
        data: dict[str, Any] = {"entity_id": entity_id}
        if domain == "script":
            data["variables"] = {**dict(context), **dict(settings.get("variables") or {})}
        return Command(
            [(domain, "turn_on", data)],
            lambda s: s is not None,  # a scene or script has no state to check afterwards
            description=f"activate {domain}",
        )


ADAPTERS: tuple[Adapter, ...] = (
    OnOffAdapter(),
    FanAdapter(),
    ClimateAdapter(),
    CoverAdapter(),
    MediaAdapter(),
    ActivationAdapter(),
)
_BY_DOMAIN = {domain: adapter for adapter in ADAPTERS for domain in adapter.domains}


def adapter_for(entity_id: str) -> Adapter | None:
    """The adapter that operates this entity, or None if it is unsupported or blocked."""
    domain = entity_id.split(".", 1)[0]
    if domain in BLOCKED_DOMAINS:
        return None
    return _BY_DOMAIN.get(domain)
