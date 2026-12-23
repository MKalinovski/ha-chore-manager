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
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv

from .const import (
    DATA_MANAGER,
    DEFAULT_SNOOZE_DAYS,
    DOMAIN,
    SCHEDULE_EVERY_N_DAYS,
    SCHEDULE_KINDS,
)
from .manager import ChoreManager

SERVICE_COMPLETE = "complete"
SERVICE_LOG_ADHOC = "log_adhoc"
SERVICE_SNOOZE = "snooze"
SERVICE_ADD_CHORE = "add_chore"

_ADD_CHORE_SCHEMA = vol.Schema(
    {
        vol.Required("name"): cv.string,
        vol.Optional("type", default=""): cv.string,
        vol.Optional("room", default=""): cv.string,
        vol.Optional("schedule_kind", default=SCHEDULE_EVERY_N_DAYS): vol.In(
            SCHEDULE_KINDS
        ),
        vol.Optional("interval_days", default=7): vol.All(
            vol.Coerce(int), vol.Range(min=1, max=3650)
        ),
        vol.Optional("grace_days", default=1): vol.All(
            vol.Coerce(int), vol.Range(min=0, max=365)
        ),
        vol.Optional("est_minutes", default=0): vol.All(
            vol.Coerce(int), vol.Range(min=0, max=1440)
        ),
        vol.Optional("steps"): vol.All(cv.ensure_list, [cv.string]),
    }
)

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

    async def _add_chore(call: ServiceCall) -> ServiceResponse:
        manager = _manager(hass)
        # A voice assistant repeating itself must not create twins.
        if (existing := manager.find_chore_by_name(call.data["name"])) is not None:
            return {"chore_id": existing.id, "existing": True}
        try:
            chore_id = manager.add_chore(
                call.data["name"],
                type=call.data["type"],
                room=call.data["room"],
                schedule_kind=call.data["schedule_kind"],
                interval_days=call.data["interval_days"],
                grace_days=call.data["grace_days"],
                steps=call.data.get("steps"),
                est_minutes=call.data["est_minutes"],
            )
        except ValueError as err:
            raise ServiceValidationError(str(err)) from err
        return {"chore_id": chore_id, "existing": False}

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
        SERVICE_ADD_CHORE,
        _add_chore,
        schema=_ADD_CHORE_SCHEMA,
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
    hass.services.async_remove(DOMAIN, SERVICE_ADD_CHORE)
