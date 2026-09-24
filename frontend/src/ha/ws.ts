import type { HomeAssistant, UnsubscribeFunc } from "./types";
import { DOMAIN } from "../const";

// Thin wrapper so panels/cards call the backend as `callBackend(hass, "add_item")`
// instead of repeating the `${DOMAIN}/...` command prefix everywhere. This is the
// frontend half of the WebSocket-API pattern described in docs/conventions.md.
export function callBackend<T = unknown>(
  hass: HomeAssistant,
  command: string,
  params: Record<string, unknown> = {},
): Promise<T> {
  return hass.callWS<T>({ type: `${DOMAIN}/${command}`, ...params });
}

// Subscribe to the backend's live state stream. `onState` fires once immediately
// with the current snapshot, then again on every change (from either spouse).
export function subscribeState<T = unknown>(
  hass: HomeAssistant,
  onState: (state: T) => void,
): Promise<UnsubscribeFunc> {
  return hass.connection.subscribeMessage<{ state: T }>(
    (message) => onState(message.state),
    { type: `${DOMAIN}/subscribe` },
  );
}
