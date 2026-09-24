"""WebSocket API — the frontend<->backend contract.

`subscribe` streams the full state (chores + logs + suggestions) to a client
and re-pushes it on every change, so all phones stay in sync live. The mutation
commands change the store; the resulting update signal fans out to all
subscribers, so mutations don't need to return state themselves.
"""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from .const import DATA_MANAGER, DEFAULT_SNOOZE_DAYS, DOMAIN, SIGNAL_UPDATE, VOCAB_KINDS
from .manager import ChoreManager

_WS_REGISTERED = f"{DOMAIN}_ws_registered"


@callback
def async_register_websockets(hass: HomeAssistant) -> None:
    if hass.data.get(_WS_REGISTERED):
        return
    for handler in (
        ws_subscribe,
        ws_add_chore,
        ws_update_chore,
        ws_delete_chore,
        ws_complete,
        ws_history,
        ws_snooze,
        ws_add_vocab,
        ws_update_vocab,
        ws_delete_vocab,
    ):
        websocket_api.async_register_command(hass, handler)
    hass.data[_WS_REGISTERED] = True


def _manager(hass: HomeAssistant) -> ChoreManager:
    return hass.data[DOMAIN][DATA_MANAGER]


def _actor(connection: websocket_api.ActiveConnection) -> str:
    user = getattr(connection, "user", None)
    return user.name if user else ""


def _ok(
    connection: websocket_api.ActiveConnection, msg: dict[str, Any], **extra: Any
) -> None:
    connection.send_result(msg["id"], extra or None)


def _guarded(func):
    """Turn manager KeyError/ValueError into a WS error instead of a crash."""

    @callback
    def wrapper(
        hass: HomeAssistant,
        connection: websocket_api.ActiveConnection,
        msg: dict[str, Any],
    ) -> None:
        try:
            func(hass, connection, msg)
        except (KeyError, ValueError) as err:
            # str(KeyError) re-quotes its argument ("\"unknown room: x\""), and
            # these messages are shown to the user verbatim.
            reason = err.args[0] if isinstance(err, KeyError) and err.args else str(err)
            connection.send_error(
                msg["id"], websocket_api.const.ERR_INVALID_FORMAT, str(reason)
            )

    return wrapper


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/subscribe"})
@callback
def ws_subscribe(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    manager = _manager(hass)

    @callback
    def _push() -> None:
        connection.send_message(
            websocket_api.event_message(msg["id"], {"state": manager.get_state()})
        )

    connection.subscriptions[msg["id"]] = async_dispatcher_connect(
        hass, SIGNAL_UPDATE, _push
    )
    connection.send_result(msg["id"])
    _push()  # initial snapshot


# NOTE: "type" is the WS envelope's command discriminator, so the chore's own
# "type" field travels as "chore_type" on the wire (the panel does this too).
@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/add_chore",
        vol.Required("name"): str,
        vol.Optional("chore_type"): str,
        vol.Optional("room"): str,
        vol.Optional("schedule_kind"): str,
        vol.Optional("interval_days"): vol.Coerce(int),
        vol.Optional("grace_days"): vol.Coerce(int),
        vol.Optional("steps"): [str],
        vol.Optional("est_minutes"): vol.Coerce(int),
    }
)
@_guarded
def ws_add_chore(hass, connection, msg):
    chore_id = _manager(hass).add_chore(
        msg["name"],
        type=msg.get("chore_type", ""),
        room=msg.get("room", ""),
        schedule_kind=msg.get("schedule_kind", "every_n_days"),
        interval_days=msg.get("interval_days", 7),
        grace_days=msg.get("grace_days", 1),
        steps=msg.get("steps"),
        est_minutes=msg.get("est_minutes", 0),
    )
    _ok(connection, msg, chore_id=chore_id)


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/update_chore",
        vol.Required("chore_id"): str,
        vol.Optional("name"): str,
        vol.Optional("chore_type"): str,
        vol.Optional("room"): str,
        vol.Optional("schedule_kind"): str,
        vol.Optional("interval_days"): vol.Coerce(int),
        vol.Optional("grace_days"): vol.Coerce(int),
        vol.Optional("steps"): [str],
        vol.Optional("est_minutes"): vol.Coerce(int),
        vol.Optional("active"): bool,
    }
)
@_guarded
def ws_update_chore(hass, connection, msg):
    fields = {
        k: msg[k]
        for k in (
            "name",
            "room",
            "schedule_kind",
            "interval_days",
            "grace_days",
            "steps",
            "est_minutes",
            "active",
        )
        if k in msg
    }
    if "chore_type" in msg:
        fields["type"] = msg["chore_type"]
    _manager(hass).update_chore(msg["chore_id"], **fields)
    _ok(connection, msg)


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/delete_chore", vol.Required("chore_id"): str}
)
@_guarded
def ws_delete_chore(hass, connection, msg):
    _manager(hass).delete_chore(msg["chore_id"])
    _ok(connection, msg)


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/complete",
        vol.Optional("chore_id"): str,
        vol.Optional("ad_hoc_name"): str,
        vol.Optional("room"): str,
        vol.Optional("done_by"): str,
        vol.Optional("notes"): str,
        vol.Optional("duration_minutes"): vol.Coerce(int),
        vol.Optional("steps_completed"): [str],
    }
)
@_guarded
def ws_complete(hass, connection, msg):
    log_id = _manager(hass).complete(
        chore_id=msg.get("chore_id", ""),
        ad_hoc_name=msg.get("ad_hoc_name", ""),
        room=msg.get("room", ""),
        done_by=msg.get("done_by") or _actor(connection),
        notes=msg.get("notes", ""),
        duration_minutes=msg.get("duration_minutes", 0),
        steps_completed=msg.get("steps_completed"),
    )
    _ok(connection, msg, log_id=log_id)


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/history",
        vol.Optional("chore_id"): str,
        vol.Optional("room"): str,
        vol.Optional("person"): str,
        vol.Optional("limit"): vol.Coerce(int),
    }
)
@_guarded
def ws_history(hass, connection, msg):
    entries = _manager(hass).get_history(
        chore_id=msg.get("chore_id", ""),
        room=msg.get("room", ""),
        person=msg.get("person", ""),
        limit=msg.get("limit", 0),
    )
    _ok(connection, msg, entries=entries)


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/snooze",
        vol.Required("chore_id"): str,
        vol.Optional("days"): vol.Coerce(int),
    }
)
@_guarded
def ws_snooze(hass, connection, msg):
    _manager(hass).snooze(msg["chore_id"], msg.get("days", DEFAULT_SNOOZE_DAYS))
    _ok(connection, msg)


# The managed vocabularies. "type" is the WS envelope's command discriminator,
# so which vocabulary we mean travels as "kind" ("type" | "room").
_KIND = vol.In(sorted(VOCAB_KINDS))


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/add_vocab",
        vol.Required("kind"): _KIND,
        vol.Required("name"): str,
        vol.Optional("color"): str,
    }
)
@_guarded
def ws_add_vocab(hass, connection, msg):
    _manager(hass).add_vocab(msg["kind"], msg["name"], msg.get("color", ""))
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/update_vocab",
        vol.Required("kind"): _KIND,
        vol.Required("name"): str,
        vol.Optional("new_name"): str,
        vol.Optional("color"): str,
    }
)
@_guarded
def ws_update_vocab(hass, connection, msg):
    _manager(hass).update_vocab(
        msg["kind"], msg["name"], msg.get("new_name"), msg.get("color")
    )
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/delete_vocab",
        vol.Required("kind"): _KIND,
        vol.Required("name"): str,
    }
)
@_guarded
def ws_delete_vocab(hass, connection, msg):
    _manager(hass).delete_vocab(msg["kind"], msg["name"])
    connection.send_result(msg["id"])
