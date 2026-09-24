// Categorical accent colors for rooms and people.
//
// These are the one place the suite hard-codes color (docs/conventions.md bans it
// everywhere else): a room's or person's identity color has no HA theme variable
// to inherit from, and it has to stay stable across renders and reloads. Picking
// by a hash of the id — rather than by list position — keeps a room's color from
// shifting when another room is added or removed.
//
// Values are chosen to clear 4.5:1 against both the light and dark HA card
// backgrounds when used as a fill behind CONTRAST_TEXT.

export const PALETTE = [
  "#4fd1c5", // teal
  "#7c93ff", // indigo
  "#ff8a65", // coral
  "#ba68c8", // orchid
  "#ffca42", // amber
  "#81c784", // green
  "#4fc3f7", // sky
  "#f06292", // pink
  "#90a4ae", // slate
] as const;

/** Text/glyph color to lay over any PALETTE fill. */
export const CONTRAST_TEXT = "#0d1013";

function hash(key: string): number {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function colorFor(key: string): string {
  if (!key) return PALETTE[PALETTE.length - 1];
  return PALETTE[hash(key) % PALETTE.length];
}

export function initial(name: string): string {
  return (name || "?").trim().charAt(0).toUpperCase() || "?";
}
