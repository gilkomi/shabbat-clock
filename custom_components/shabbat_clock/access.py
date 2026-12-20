"""Who may do what (spec section 5.6).

Home Assistant only knows "administrator" and "everyone else". Shabbat Clock keeps one
role per Home Assistant user and checks it with the single function below, whichever way
the request arrives: a WebSocket command, a service call or a change to an entity. A
request that carries no user (an automation, the system itself) is trusted.

Roles, from most to least powerful:

* ``admin``  everything. Every Home Assistant administrator is one, always.
* ``member`` day-to-day actions: home / away, skipping a zone, the checklist.
* ``viewer`` looking only.
* ``none``   nothing at all. (State of entities stays readable in Home Assistant itself.)
"""

from __future__ import annotations

from typing import TYPE_CHECKING

from homeassistant.core import Context, HomeAssistant
from homeassistant.exceptions import Unauthorized

if TYPE_CHECKING:
    from .store import ShabbatStore

ROLE_ADMIN = "admin"
ROLE_MEMBER = "member"
ROLE_VIEWER = "viewer"
ROLE_NONE = "none"
ROLES = (ROLE_ADMIN, ROLE_MEMBER, ROLE_VIEWER, ROLE_NONE)
RANK = {ROLE_NONE: 0, ROLE_VIEWER: 1, ROLE_MEMBER: 2, ROLE_ADMIN: 3}
DEFAULT_ROLE = ROLE_VIEWER


class RoleError(ValueError):
    """An invalid role change."""


def _users(store: ShabbatStore) -> dict:
    return store.data.setdefault("users", {"roles": {}, "default_role": DEFAULT_ROLE})


def default_role(store: ShabbatStore) -> str:
    return _users(store).get("default_role", DEFAULT_ROLE)


async def async_role(hass: HomeAssistant, store: ShabbatStore, user_id: str | None) -> str:
    """The role of a Home Assistant user (``admin`` for no user at all)."""
    if user_id is None:
        return ROLE_ADMIN
    user = await hass.auth.async_get_user(user_id)
    if user is None or not user.is_active:
        return ROLE_NONE
    if user.is_admin or user.is_owner:
        return ROLE_ADMIN
    stored = _users(store)["roles"].get(user_id, default_role(store))
    # "admin" belongs to Home Assistant administrators only (also for older stored data)
    return ROLE_MEMBER if stored == ROLE_ADMIN else stored


async def async_require(
    hass: HomeAssistant,
    store: ShabbatStore,
    user_id: str | None,
    minimum: str,
    *,
    context: Context | None = None,
) -> str:
    """Raise ``Unauthorized`` unless the user has at least ``minimum``; returns their role."""
    role = await async_role(hass, store, user_id)
    if RANK[role] < RANK[minimum]:
        store.log("denied", user=user_id, needed=minimum, role=role)
        raise Unauthorized(context=context, user_id=user_id)
    return role


async def async_set_role(
    hass: HomeAssistant, store: ShabbatStore, target_id: str, role: str, *, by: str | None
) -> None:
    """Give a user a role. Administrators and yourself cannot be changed."""
    if role not in ROLES:
        raise RoleError(f"Unknown role {role}")
    if role == ROLE_ADMIN:
        raise RoleError("Only a Home Assistant administrator is an administrator")
    user = await hass.auth.async_get_user(target_id)
    if user is None:
        raise RoleError("Unknown user")
    if user.is_admin or user.is_owner:
        raise RoleError("A Home Assistant administrator is always an administrator")
    if target_id == by:
        raise RoleError("You cannot change your own role")
    _users(store)["roles"][target_id] = role
    store.log("role_set", user=target_id, role=role, by=by)
    store.schedule_save()


def set_default_role(store: ShabbatStore, role: str) -> None:
    if role not in (ROLE_MEMBER, ROLE_VIEWER, ROLE_NONE):
        raise RoleError("The default role cannot be administrator")
    _users(store)["default_role"] = role
    store.schedule_save()


async def async_list_users(hass: HomeAssistant, store: ShabbatStore) -> list[dict]:
    """Every active Home Assistant user with the role they have here."""
    result = []
    for user in await hass.auth.async_get_users():
        if not user.is_active or user.system_generated:
            continue
        result.append(
            {
                "id": user.id,
                "name": user.name,
                "ha_admin": user.is_admin or user.is_owner,
                "role": await async_role(hass, store, user.id),
            }
        )
    return sorted(result, key=lambda item: item["name"] or "")
