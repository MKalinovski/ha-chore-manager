"""Sensors — glanceable counts that also drive automations/notifications.

`sensor.chore_manager_due_today`  = chores currently due or overdue.
`sensor.chore_manager_overdue`    = chores past due + grace only.

Both update live off the same dispatcher signal the WebSocket subscription
uses, and both recompute from the suggestion engine (single source of truth).
"""

from __future__ import annotations

from homeassistant.components.sensor import SensorEntity, SensorStateClass
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import DATA_MANAGER, DOMAIN, SIGNAL_UPDATE, STATUS_OVERDUE
from .manager import ChoreManager


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    manager: ChoreManager = hass.data[DOMAIN][DATA_MANAGER]
    async_add_entities([ChoresDueTodaySensor(manager), ChoresOverdueSensor(manager)])


class _ChoreCountSensor(SensorEntity):
    # No device, so an explicit name -> the exact entity_id from the contract.
    _attr_has_entity_name = False
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_should_poll = False

    def __init__(self, manager: ChoreManager) -> None:
        self._manager = manager

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(
            async_dispatcher_connect(self.hass, SIGNAL_UPDATE, self._handle_update)
        )

    @callback
    def _handle_update(self) -> None:
        self.async_write_ha_state()


class ChoresDueTodaySensor(_ChoreCountSensor):
    # -> sensor.chore_manager_due_today
    _attr_name = "Chore manager due today"
    _attr_icon = "mdi:broom"

    def __init__(self, manager: ChoreManager) -> None:
        super().__init__(manager)
        self._attr_unique_id = f"{DOMAIN}_due_today"

    @property
    def native_value(self) -> int:
        # Every suggestion is either "due" or "overdue" — both count as due today.
        return len(self._manager.get_suggestions())


class ChoresOverdueSensor(_ChoreCountSensor):
    # -> sensor.chore_manager_overdue
    _attr_name = "Chore manager overdue"
    _attr_icon = "mdi:alert-circle-outline"

    def __init__(self, manager: ChoreManager) -> None:
        super().__init__(manager)
        self._attr_unique_id = f"{DOMAIN}_overdue"

    @property
    def native_value(self) -> int:
        return sum(
            1
            for s in self._manager.get_suggestions()
            if s["status"] == STATUS_OVERDUE
        )
