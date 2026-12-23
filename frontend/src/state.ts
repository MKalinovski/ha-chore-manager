// Chore-manager domain state: mirrors the snapshot the backend pushes
// (manager.get_state) — chores + logs + precomputed suggestions.
//
// Everything below the type declarations is a pure derivation over that
// snapshot. The backend stays the source of truth for *what is due*; grouping,
// filtering and the stats rollup are view concerns and live here.

import { colorFor } from "./palette";

export interface Chore {
  id: string;
  name: string;
  type: string;
  room: string;
  schedule_kind: "every_n_days" | "manual";
  interval_days: number;
  grace_days: number;
  steps: string[];
  est_minutes: number;
  active: boolean;
  snoozed_until: string;
  created_at: string;
}

export interface LogEntry {
  id: string;
  chore_id: string;
  ad_hoc_name: string;
  room: string;
  done_by: string;
  done_at: string;
  notes: string;
  /** 0 = not recorded. */
  duration_minutes: number;
  steps_completed: string[];
}

export interface Suggestion {
  chore_id: string;
  name: string;
  room: string;
  due_in_days: number; // negative = overdue
  status: "due" | "overdue";
}

/** One entry in a managed vocabulary (chore types, rooms). `name` is the identity. */
export interface Tag {
  name: string;
  /** Empty means "derive the color from the name". */
  color: string;
  /** How many chores/logs reference it — the backend refuses to delete one in use. */
  usage: number;
}

export interface ChoreState {
  chores: Chore[];
  logs: LogEntry[];
  suggestions: Suggestion[];
  chore_types: Tag[];
  rooms: Tag[];
}

export const EMPTY_STATE: ChoreState = {
  chores: [],
  logs: [],
  suggestions: [],
  chore_types: [],
  rooms: [],
};

/** The color for a room: the vocabulary's override, else derived from the name. */
export function roomColor(state: ChoreState, name: string): string {
  const known = state.rooms.find((r) => r.name.toLowerCase() === name.toLowerCase());
  return known?.color || colorFor(name);
}

/**
 * Chore types offered by the add-sheet: the managed vocabulary, plus any type a
 * chore still carries that isn't in it — so a type that predates the vocabulary
 * stays visible instead of quietly vanishing.
 */
export function choreTypes(state: ChoreState): string[] {
  const vocab = state.chore_types.map((t) => t.name);
  const known = new Set(vocab.map((n) => n.toLowerCase()));
  const strays = [...new Set(state.chores.map((c) => c.type))]
    .filter((t) => t && !known.has(t.toLowerCase()))
    .sort();
  return [...vocab, ...strays];
}

export function activeChores(state: ChoreState): Chore[] {
  return state.chores
    .filter((c) => c.active)
    .sort(
      (a, b) =>
        (a.room || "~").localeCompare(b.room || "~") ||
        a.name.localeCompare(b.name),
    );
}

export function choreById(state: ChoreState, id: string): Chore | undefined {
  return state.chores.find((c) => c.id === id);
}

export function choreName(state: ChoreState, entry: LogEntry): string {
  if (entry.ad_hoc_name) return entry.ad_hoc_name;
  const c = choreById(state, entry.chore_id);
  return c ? c.name : "(usunięty obowiązek)";
}

/**
 * Manual-schedule chores. The suggestion engine never surfaces these (they have
 * no due date), so Today pins them below the scheduled work instead.
 */
export function pinnedChores(state: ChoreState): Chore[] {
  return activeChores(state).filter((c) => c.schedule_kind === "manual");
}

/** Rooms in use, whether or not they still match an HA area. */
export function rooms(state: ChoreState): string[] {
  const set = new Set<string>();
  for (const c of state.chores) if (c.active && c.room) set.add(c.room);
  for (const l of state.logs) if (l.room) set.add(l.room);
  return [...set].sort();
}

/** Names that appear as `done_by` in history. */
export function people(state: ChoreState): string[] {
  const set = new Set<string>();
  for (const l of state.logs) if (l.done_by) set.add(l.done_by);
  return [...set].sort();
}

export function formatDate(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("pl");
}

/** Whole days between `iso` and now, floored at 0. */
export function daysAgo(iso: string): number {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 0;
  const ms = Date.now() - d.getTime();
  return Math.max(0, Math.floor(ms / 86_400_000));
}

export function relativeDay(iso: string): string {
  const n = daysAgo(iso);
  if (n === 0) return "Dziś";
  if (n === 1) return "Wczoraj";
  if (n < 30) return `${n} dni temu`;
  return formatDate(iso);
}

/**
 * How late a suggestion is, in words. Note this tracks `due_in_days`, not
 * `status`: the backend only flips a chore to "overdue" once it's past its
 * grace days, so a chore can be genuinely days late while still status "due".
 * The section header conveys the grace-aware status; this conveys the days.
 */
export function statusLabel(s: Suggestion): string {
  return s.due_in_days === 0 ? "Na dziś" : `${dni(-s.due_in_days)} po terminie`;
}

// ---- stats ----------------------------------------------------------------

export interface PersonStat {
  name: string;
  count: number;
  minutes: number;
  /** Share of completions in the period, 0-100. */
  pct: number;
}

export interface Stats {
  count: number;
  minutes: number;
  perPerson: PersonStat[];
}

/**
 * Completion rollup over the last `days`. `names` seeds the person list so that
 * someone with zero completions this period still shows up at 0% rather than
 * vanishing from the balance.
 */
export function stats(
  state: ChoreState,
  days: number,
  names: string[],
): Stats {
  const inPeriod = state.logs.filter((l) => daysAgo(l.done_at) <= days);
  const seen = new Map<string, PersonStat>();
  for (const name of names)
    seen.set(name, { name, count: 0, minutes: 0, pct: 0 });

  let minutes = 0;
  for (const l of inPeriod) {
    minutes += l.duration_minutes || 0;
    if (!l.done_by) continue;
    const stat = seen.get(l.done_by) ?? {
      name: l.done_by,
      count: 0,
      minutes: 0,
      pct: 0,
    };
    stat.count += 1;
    stat.minutes += l.duration_minutes || 0;
    seen.set(l.done_by, stat);
  }

  const perPerson = [...seen.values()];
  for (const p of perPerson)
    p.pct = inPeriod.length
      ? Math.round((p.count / inPeriod.length) * 100)
      : 0;
  perPerson.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  return { count: inPeriod.length, minutes, perPerson };
}

// ---- history grouping -----------------------------------------------------

export type Pivot = "chore" | "room" | "person";

export interface HistoryEntry {
  id: string;
  title: string;
  sub: string;
  sortKey: string;
}

export interface HistoryGroup {
  key: string;
  label: string;
  entries: HistoryEntry[];
}

/** History bucketed by chore, room or person; biggest bucket first. */
export function historyGroups(
  state: ChoreState,
  pivot: Pivot,
): HistoryGroup[] {
  const groups = new Map<string, HistoryGroup>();

  for (const l of state.logs) {
    const title = choreName(state, l);
    const key =
      pivot === "room"
        ? l.room || "Bez pomieszczenia"
        : pivot === "person"
          ? l.done_by || "Nieprzypisane"
          : l.chore_id || l.ad_hoc_name;

    // Don't repeat the pivot inside the rows it already groups by.
    const parts = [relativeDay(l.done_at)];
    if (pivot !== "person" && l.done_by) parts.push(l.done_by);
    if (pivot !== "room" && l.room) parts.push(l.room);
    if (l.duration_minutes) parts.push(`${l.duration_minutes} min`);
    if (l.notes) parts.push(l.notes);

    let group = groups.get(key);
    if (!group) {
      group = { key, label: pivot === "chore" ? title : key, entries: [] };
      groups.set(key, group);
    }
    group.entries.push({
      id: l.id,
      title,
      sub: parts.join(" · "),
      sortKey: l.done_at,
    });
  }

  const out = [...groups.values()];
  for (const g of out) g.entries.sort((a, b) => b.sortKey.localeCompare(a.sortKey));
  out.sort(
    (a, b) => b.entries.length - a.entries.length || a.label.localeCompare(b.label),
  );
  return out;
}

/** Polish plural: 1 obowiązek, 2–4 obowiązki, 5+ obowiązków (12–14 too). */
export function plural(n: number, one: string, few: string, many: string): string {
  const d = n % 10;
  const h = n % 100;
  return n === 1 ? one : d >= 2 && d <= 4 && (h < 12 || h > 14) ? few : many;
}

/** "1 dzień", "3 dni". */
export const dni = (n: number): string => (n === 1 ? "1 dzień" : `${n} dni`);
