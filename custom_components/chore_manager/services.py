"""Public services — the automatable / cross-integration contract.

These are what actionable notifications and automations call back into:
`complete` marks a chore done (by id or case-insensitive name), `log_adhoc`
records a one-time job that isn't in the catalog, and `snooze` pushes a
chore's next suggestion out.
"""

from __future__ import annotations

import voluptuous as vol

from homeassistant.core import (
    HomeAssistant,
    ServiceCall,
    ServiceResponse,
    SupportsResponse,
    callback,
)
from homeassistant.helpers import config_validation as cv

from .const import DATA_MANAGER, DEFAULT_SNOOZE_DAYS, DOMAIN
from .manager import ChoreManager

SERVICE_COMPLETE = "complete"
SERVICE_LOG_ADHOC = "log_adhoc"
SERVICE_SNOOZE = "snooze"

_COMPLETE_SCHEMA = vol.Schema(
    {
        vol.Optional("chore_id"): cv.string,
        vol.Optional("name"): cv.string,
        vol.Optional("done_by"): cv.string,
        vol.Optional("notes"): cv.string,
        vol.Optional("duration_minutes"): vol.Coerce(int),
    }
)

_LOG_ADHOC_SCHEMA = vol.Schema(
    {
        vol.Required("name"): cv.string,
        vol.Optional("room"): cv.string,
        vol.Optional("done_by"): cv.string,
        vol.Optional("notes"): cv.string,
        vol.Optional("duration_minutes"): vol.Coerce(int),
    }
)

_SNOOZE_SCHEMA = vol.Schema(
    {
        vol.Required("chore_id"): cv.string,
        vol.Optional("days"): vol.Coerce(int),
    }
)


def _manager(hass: HomeAssistant) -> ChoreManager:
    return hass.data[DOMAIN][DATA_MANAGER]


@callback
def async_register_services(hass: HomeAssistant) -> None:
    async def _complete(call: ServiceCall) -> ServiceResponse:
        manager = _manager(hass)
        chore_id = call.data.get("chore_id", "")
        name = call.data.get("name", "")
        if not chore_id and name:
            chore = manager.find_chore_by_name(name)
            if chore is None:
                raise ValueError(f"unknown chore: {name}")
            chore_id = chore.id
        log_id = manager.complete(
            chore_id=chore_id,
            done_by=call.data.get("done_by", ""),
            notes=call.data.get("notes", ""),
            duration_minutes=call.data.get("duration_minutes", 0),
        )
        return {"log_id": log_id}

    async def _log_adhoc(call: ServiceCall) -> ServiceResponse:
        log_id = _manager(hass).complete(
            ad_hoc_name=call.data["name"],
            room=call.data.get("room", ""),
            done_by=call.data.get("done_by", ""),
            notes=call.data.get("notes", ""),
            duration_minutes=call.data.get("duration_minutes", 0),
        )
        return {"log_id": log_id}

    async def _snooze(call: ServiceCall) -> None:
        _manager(hass).snooze(
            call.data["chore_id"], call.data.get("days", DEFAULT_SNOOZE_DAYS)
        )

    hass.services.async_register(
        DOMAIN,
        SERVICE_COMPLETE,
        _complete,
        schema=_COMPLETE_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_LOG_ADHOC,
        _log_adhoc,
        schema=_LOG_ADHOC_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_SNOOZE,
        _snooze,
        schema=_SNOOZE_SCHEMA,
    )


@callback
def async_unregister_services(hass: HomeAssistant) -> None:
    hass.services.async_remove(DOMAIN, SERVICE_COMPLETE)
    hass.services.async_remove(DOMAIN, SERVICE_LOG_ADHOC)
    hass.services.async_remove(DOMAIN, SERVICE_SNOOZE)
