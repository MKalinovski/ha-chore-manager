// Lookups into Home Assistant's own registries, so the chores UI reuses the
// house the user already described to HA instead of inventing its own.
//
//   * rooms  <- the area registry
//   * people <- the `person.*` entities
//
// Both are read-only here. A chore stores its room as the *area name* (a plain
// string, matching the backend's free-text `room` field), not an area_id — that
// keeps the WebSocket contract unchanged and keeps history readable after an
// area is renamed or deleted.

import type { HomeAssistant, UnsubscribeFunc } from "./types";

export interface Area {
  area_id: string;
  name: string;
}

export interface Person {
  /** The person's display name, which is what lands in `LogEntry.done_by`. */
  name: string;
  entity_id: string;
}

/**
 * Current areas, re-fetched whenever the area registry changes. `onAreas` fires
 * once immediately with the current list.
 */
export async function subscribeAreas(
  hass: HomeAssistant,
  onAreas: (areas: Area[]) => void,
): Promise<UnsubscribeFunc> {
  const refresh = async (): Promise<void> => {
    const areas = await hass.callWS<Area[]>({ type: "config/area_registry/list" });
    onAreas([...areas].sort((a, b) => a.name.localeCompare(b.name)));
  };
  const unsub = await hass.connection.subscribeMessage(() => void refresh(), {
    type: "subscribe_events",
    event_type: "area_registry_updated",
  });
  await refresh();
  return unsub;
}

/** `person.*` entities, sorted by display name. */
export function people(hass: HomeAssistant): Person[] {
  return Object.values(hass.states)
    .filter((e) => e.entity_id.startsWith("person."))
    .map((e) => ({
      entity_id: e.entity_id,
      name: e.attributes.friendly_name || e.entity_id.slice("person.".length),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** The person entity matching the logged-in user, if there is one. */
export function currentPerson(hass: HomeAssistant): Person | undefined {
  const me = hass.user?.name;
  if (!me) return undefined;
  return people(hass).find((p) => p.name === me);
}
