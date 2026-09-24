# Chores Assistant

Household chore manager for Home Assistant: a catalog of chores tagged by room
and type, each on a repeat schedule, with **who-did-what-when** history and a
smart **"due today"** suggestion list.

## Installation (HACS)

1. HACS → ⋮ → **Custom repositories** → add `https://github.com/kalinowski-dev/ha-chore-manager`, type **Integration**.
2. Find it in HACS → **Download** → restart Home Assistant.
3. Settings → Devices & Services → **Add Integration** → search for it.

Updates show up in HACS automatically when a new GitHub release is published.

## Features (this version)

- Chores with room, type, and an every-N-days schedule (+ grace period).
- **Today** view: due/overdue suggestions with one-tap **Done** and **Snooze**.
- **All chores**: add form + catalog list; delete is a soft-delete so history
  survives.
- **History**: full completion log, filterable by chore / room / person.
- **Ad-hoc jobs**: log one-time work not in the catalog.
- `sensor.chore_manager_due_today` and `sensor.chore_manager_overdue` for
  dashboards and notification automations.
- Sidebar **Chores** panel + a **Chores Due Today** dashboard card.

## Architecture

Store-backed `ChoreManager` is the single
source of truth; the WebSocket `subscribe` command pushes the full state
(chores + logs + freshly computed suggestions) on every change.

| Piece | File |
|---|---|
| Data model (Chore / LogEntry) | `custom_components/chore_manager/models.py` |
| Store + mutations + suggestion engine | `manager.py` |
| WebSocket API | `websocket.py` |
| Services + schema | `services.py` / `services.yaml` |
| Count sensors | `sensor.py` |
| Panel + card serving | `frontend.py` |
| Frontend (Lit/TS) | `frontend/src/` → `custom_components/.../frontend/chore_manager.js` |

### Suggestion engine

For each active `every_n_days` chore: `due = last done_at + interval_days`
(never done → due now); **overdue** once past `due + grace_days`; snoozed chores
are skipped while `snoozed_until` is in the future. Completing a chore resets its
next due date from the actual completion time (no schedule drift).

### Services

- `chore_manager.complete { chore_id? | name?, done_by?, notes? }` → `{log_id}`
- `chore_manager.log_adhoc { name, room?, done_by?, notes? }` → `{log_id}`
- `chore_manager.snooze { chore_id, days? }`

### Events

- `chore_manager_updated` — any change.
- `chore_manager_completed` — `{chore_id, name, done_by}` on completion.

### WS note

The chore's own `type` field travels as `chore_type` on the wire, because `type`
is the WebSocket envelope's command discriminator.

## Build & install

```
cd frontend && npm install && npm run build   # -> chore_manager.js (committed)
```

Then install via HACS (see *Installation* above).

## Not yet implemented (next passes)

- Step checklists in the completion UI (the data model carries `steps`).
- Weekly/monthly schedule kinds (only `every_n_days` + `manual` so far).
- Actionable notifications (events are the hook), fairness/balance stats.
- Rooms as HA areas rather than free-text strings.
