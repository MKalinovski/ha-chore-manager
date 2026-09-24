from __future__ import annotations

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

from .const import DATA_MANAGER, DOMAIN
from .frontend import async_register_frontend, async_unregister_frontend
from .manager import ChoreManager
from .services import async_register_services, async_unregister_services
from .websocket import async_register_websockets

PLATFORMS = ["sensor"]


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    manager = ChoreManager(hass)
    await manager.async_load()

    hass.data.setdefault(DOMAIN, {})
    hass.data[DOMAIN][DATA_MANAGER] = manager

    async_register_websockets(hass)
    async_register_services(hass)
    await async_register_frontend(hass)

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    unloaded = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unloaded:
        async_unregister_services(hass)
        async_unregister_frontend(hass)
        hass.data.pop(DOMAIN, None)
    return unloaded
