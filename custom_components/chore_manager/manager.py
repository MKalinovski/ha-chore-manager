"""ChoreManager — in-memory source of truth, persisted via Store.

Every mutation updates memory, schedules a (debounced) save, fires the update
signal (so WebSocket subscribers + entities refresh), and emits a bus event.
Reads are served from memory. All mutation methods are @callback (sync) — they
never block the event loop.

The suggestion engine is a pure function of the data: for every active
``every_n_days`` chore, ``due = last done_at + interval_days`` (never done ->
due immediately); it's *overdue* once past ``due + grace_days``; snoozed chores
are skipped while ``snoozed_until`` is in the future.
"""

from __future__ import annotations

import dataclasses
from datetime import date, datetime, timedelta
from typing import Any

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util
from homeassistant.util.uuid import random_uuid_hex

from .const import (
    DEFAULT_CHORE_TYPES,
    DEFAULT_SNOOZE_DAYS,
    EVENT_COMPLETED,
    EVENT_UPDATED,
    SAVE_DELAY,
    SCHEDULE_EVERY_N_DAYS,
    SCHEDULE_KINDS,
    SIGNAL_UPDATE,
    STATUS_DUE,
    STATUS_OVERDUE,
    STORAGE_KEY,
    STORAGE_VERSION,
    VOCAB_KINDS,
    VOCAB_ROOM,
    VOCAB_TYPE,
)
from .models import Chore, ChoreData, LogEntry, Tag


def _norm(name: str) -> str:
    return name.strip().casefold()


class ChoreManager:
    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self._store: Store = Store(hass, STORAGE_VERSION, STORAGE_KEY)
        self.data = ChoreData()

    async def async_load(self) -> None:
        raw = await self._store.async_load()
        if raw:
            self.data = ChoreData.from_dict(raw)
        self._seed_vocab()

    @callback
    def _seed_vocab(self) -> None:
        """Populate both vocabularies once, from the presets plus existing data."""
        if self.data.vocab_seeded:
            return

        def merge(names: list[str], extras: list[str]) -> list[Tag]:
            known = {_norm(n) for n in names}
            for extra in extras:
                if extra and _norm(extra) not in known:
                    known.add(_norm(extra))
                    names.append(extra)
            return [Tag(name=n) for n in names]

        used_types = [c.type for c in self.data.chores.values()]
        # History keeps a room even after its chore is gone, so seed from both.
        used_rooms = [c.room for c in self.data.chores.values()]
        used_rooms += [entry.room for entry in self.data.logs]

        self.data.chore_types = merge(list(DEFAULT_CHORE_TYPES), used_types)
        self.data.rooms = merge([], sorted({r for r in used_rooms if r}))
        self.data.vocab_seeded = True
        self._store.async_delay_save(self.data.to_dict, SAVE_DELAY)

    # ---- internals -------------------------------------------------------

    @callback
    def _save_and_notify(self) -> None:
        self._store.async_delay_save(self.data.to_dict, SAVE_DELAY)
        async_dispatcher_send(self.hass, SIGNAL_UPDATE)
        self.hass.bus.async_fire(EVENT_UPDATED)

    def _require_chore(self, chore_id: str) -> Chore:
        chore = self.data.chores.get(chore_id)
        if chore is None:
            raise KeyError(f"unknown chore: {chore_id}")
        return chore

    @staticmethod
    def _validate_schedule(
        schedule_kind: str, interval_days: int, grace_days: int
    ) -> None:
        if schedule_kind not in SCHEDULE_KINDS:
            raise ValueError(f"unknown schedule_kind: {schedule_kind}")
        if interval_days < 1:
            raise ValueError("interval_days must be >= 1")
        if grace_days < 0:
            raise ValueError("grace_days must be >= 0")

    def find_chore_by_name(self, name: str) -> Chore | None:
        """Case-insensitive name lookup; active chores win over inactive ones."""
        target = _norm(name)
        matches = [c for c in self.data.chores.values() if _norm(c.name) == target]
        matches.sort(key=lambda c: not c.active)
        return matches[0] if matches else None

    # ---- managed vocabularies (chore types, rooms) -------------------------

    def _vocab(self, kind: str) -> list[Tag]:
        if kind not in VOCAB_KINDS:
            raise ValueError(
                f"unknown vocabulary: {kind!r} (expected one of {sorted(VOCAB_KINDS)})"
            )
        return getattr(self.data, VOCAB_KINDS[kind])

    def _find_vocab(self, kind: str, name: str) -> Tag:
        target = _norm(name)
        tag = next((t for t in self._vocab(kind) if _norm(t.name) == target), None)
        if tag is None:
            raise KeyError(f"unknown {kind}: {name}")
        return tag

    @callback
    def vocab_usage(self, kind: str, name: str) -> int:
        """How many *active* chores reference this entry.

        Deliberately ignores history and soft-deleted chores. Both are immutable
        from the UI, so counting them would make any room that was ever used
        permanently undeletable. Deleting a vocabulary entry only drops the
        suggestion — the strings on old records stay, and the panel still shows
        them as unmanaged strays.
        """
        target = _norm(name)
        field = "type" if kind == VOCAB_TYPE else "room"
        return sum(
            1
            for c in self.data.chores.values()
            if c.active and _norm(getattr(c, field)) == target
        )

    @callback
    def add_vocab(self, kind: str, name: str, color: str = "") -> None:
        clean = str(name).strip()
        if not clean:
            raise ValueError(f"{kind} name is required")
        if any(_norm(t.name) == _norm(clean) for t in self._vocab(kind)):
            raise ValueError(f"{kind} already exists: {clean!r}")
        self._vocab(kind).append(Tag(name=clean, color=str(color).strip()))
        self._save_and_notify()

    @callback
    def update_vocab(
        self,
        kind: str,
        name: str,
        new_name: str | None = None,
        color: str | None = None,
    ) -> None:
        """Rename and/or recolor an entry, cascading a rename onto every record."""
        tag = self._find_vocab(kind, name)

        if color is not None:
            tag.color = str(color).strip()

        if new_name is not None:
            clean = str(new_name).strip()
            if not clean:
                raise ValueError(f"{kind} name is required")
            if _norm(clean) != _norm(tag.name) and any(
                _norm(t.name) == _norm(clean) for t in self._vocab(kind)
            ):
                raise ValueError(f"{kind} already exists: {clean!r}")
            old = _norm(tag.name)
            tag.name = clean
            # The string on a chore/log *is* the reference, so carry it over.
            if kind == VOCAB_TYPE:
                for chore in self.data.chores.values():
                    if _norm(chore.type) == old:
                        chore.type = clean
            else:
                for chore in self.data.chores.values():
                    if _norm(chore.room) == old:
                        chore.room = clean
                for entry in self.data.logs:
                    if _norm(entry.room) == old:
                        entry.room = clean

        self._save_and_notify()

    @callback
    def delete_vocab(self, kind: str, name: str) -> None:
        tag = self._find_vocab(kind, name)
        used = self.vocab_usage(kind, tag.name)
        if used:
            noun = "chore" if used == 1 else "chores"
            raise ValueError(
                f"{tag.name!r} is used by {used} active {noun} — reassign them first"
            )
        setattr(
            self.data,
            VOCAB_KINDS[kind],
            [t for t in self._vocab(kind) if _norm(t.name) != _norm(tag.name)],
        )
        self._save_and_notify()

    # ---- reads -----------------------------------------------------------

    @callback
    def get_state(self) -> dict[str, Any]:
        """Full snapshot pushed to WS subscribers (suggestions in every push)."""
        return {
            "chores": [dataclasses.asdict(c) for c in self.data.chores.values()],
            "logs": self.get_history(),
            "suggestions": self.get_suggestions(),
            "chore_types": [
                {**dataclasses.asdict(t), "usage": self.vocab_usage(VOCAB_TYPE, t.name)}
                for t in self.data.chore_types
            ],
            "rooms": [
                {**dataclasses.asdict(t), "usage": self.vocab_usage(VOCAB_ROOM, t.name)}
                for t in self.data.rooms
            ],
        }

    @callback
    def get_history(
        self,
        *,
        chore_id: str = "",
        room: str = "",
        person: str = "",
        limit: int = 0,
    ) -> list[dict[str, Any]]:
        """Log entries, filters ANDed, newest first."""
        entries = list(self.data.logs)
        if chore_id:
            entries = [e for e in entries if e.chore_id == chore_id]
        if room:
            target = _norm(room)
            entries = [e for e in entries if _norm(e.room) == target]
        if person:
            target = _norm(person)
            entries = [e for e in entries if _norm(e.done_by) == target]
        # done_at is a uniform ISO timestamp, so string sort == time sort.
        entries.sort(key=lambda e: e.done_at, reverse=True)
        if limit > 0:
            entries = entries[:limit]
        return [dataclasses.asdict(e) for e in entries]

    @callback
    def get_suggestions(self, *, today: date | None = None) -> list[dict[str, Any]]:
        """Due/overdue chores, most-overdue first. Pure function of the data."""
        if today is None:
            today = dt_util.now().date()

        last_done: dict[str, date] = {}
        for entry in self.data.logs:
            if not entry.chore_id or not entry.done_at:
                continue
            try:
                done = datetime.fromisoformat(entry.done_at).date()
            except ValueError:
                continue
            prev = last_done.get(entry.chore_id)
            if prev is None or done > prev:
                last_done[entry.chore_id] = done

        suggestions: list[dict[str, Any]] = []
        for chore in self.data.chores.values():
            if not chore.active or chore.schedule_kind != SCHEDULE_EVERY_N_DAYS:
                continue
            if chore.snoozed_until:
                try:
                    if date.fromisoformat(chore.snoozed_until) > today:
                        continue
                except ValueError:
                    pass  # malformed snooze never blocks a suggestion
            last = last_done.get(chore.id)
            due = (
                today  # never done -> due immediately
                if last is None
                else last + timedelta(days=max(chore.interval_days, 1))
            )
            due_in_days = (due - today).days
            if due_in_days > 0:
                continue  # not due yet
            status = (
                STATUS_OVERDUE if -due_in_days > chore.grace_days else STATUS_DUE
            )
            suggestions.append(
                {
                    "chore_id": chore.id,
                    "name": chore.name,
                    "room": chore.room,
                    "due_in_days": due_in_days,
                    "status": status,
                }
            )
        suggestions.sort(key=lambda s: (s["due_in_days"], _norm(s["name"])))
        return suggestions

    # ---- chores ----------------------------------------------------------

    @callback
    def add_chore(
        self,
        name: str,
        *,
        type: str = "",  # noqa: A002 - matches the wire/model field name
        room: str = "",
        schedule_kind: str = SCHEDULE_EVERY_N_DAYS,
        interval_days: int = 7,
        grace_days: int = 1,
        steps: list[str] | None = None,
        est_minutes: int = 0,
    ) -> str:
        name = name.strip()
        if not name:
            raise ValueError("chore name is required")
        self._validate_schedule(schedule_kind, interval_days, grace_days)
        chore = Chore(
            id=random_uuid_hex(),
            name=name,
            type=type.strip(),
            room=room.strip(),
            schedule_kind=schedule_kind,
            interval_days=interval_days,
            grace_days=grace_days,
            steps=[s for s in (steps or []) if s.strip()],
            est_minutes=est_minutes,
            created_at=dt_util.utcnow().isoformat(),
        )
        self.data.chores[chore.id] = chore
        self._save_and_notify()
        return chore.id

    @callback
    def update_chore(self, chore_id: str, **fields: Any) -> None:
        chore = self._require_chore(chore_id)
        allowed = {
            "name",
            "type",
            "room",
            "schedule_kind",
            "interval_days",
            "grace_days",
            "steps",
            "est_minutes",
            "active",
        }
        updates = {
            k: v for k, v in fields.items() if k in allowed and v is not None
        }
        if "name" in updates and not str(updates["name"]).strip():
            raise ValueError("chore name is required")
        self._validate_schedule(
            updates.get("schedule_kind", chore.schedule_kind),
            updates.get("interval_days", chore.interval_days),
            updates.get("grace_days", chore.grace_days),
        )
        for key, value in updates.items():
            if key == "name":
                value = str(value).strip()
            if key == "steps":
                value = [s for s in value if str(s).strip()]
            setattr(chore, key, value)
        self._save_and_notify()

    @callback
    def delete_chore(self, chore_id: str) -> None:
        """Soft delete: mark inactive so its history stays intact."""
        chore = self._require_chore(chore_id)
        chore.active = False
        self._save_and_notify()

    # ---- completion / snooze ----------------------------------------------

    @callback
    def complete(
        self,
        *,
        chore_id: str = "",
        ad_hoc_name: str = "",
        room: str = "",
        done_by: str = "",
        notes: str = "",
        duration_minutes: int = 0,
        steps_completed: list[str] | None = None,
    ) -> str:
        """Record a completion. Exactly one of chore_id / ad_hoc_name required."""
        chore_id = chore_id.strip()
        ad_hoc_name = ad_hoc_name.strip()
        if bool(chore_id) == bool(ad_hoc_name):
            raise ValueError("exactly one of chore_id or ad_hoc_name is required")
        if duration_minutes < 0:
            raise ValueError("duration_minutes must be >= 0")

        if chore_id:
            chore = self._require_chore(chore_id)
            name = chore.name
            room = chore.room
            chore.snoozed_until = ""  # completing resets any snooze
        else:
            name = ad_hoc_name
            room = room.strip()

        entry = LogEntry(
            id=random_uuid_hex(),
            chore_id=chore_id,
            ad_hoc_name=ad_hoc_name,
            room=room,
            done_by=done_by.strip(),
            done_at=dt_util.utcnow().isoformat(),
            notes=notes,
            duration_minutes=duration_minutes,
            steps_completed=list(steps_completed or []),
        )
        self.data.logs.append(entry)
        self.hass.bus.async_fire(
            EVENT_COMPLETED,
            {"chore_id": chore_id, "name": name, "done_by": entry.done_by},
        )
        self._save_and_notify()
        return entry.id

    @callback
    def snooze(self, chore_id: str, days: int = DEFAULT_SNOOZE_DAYS) -> None:
        """Push the chore's next suggestion out by ``days`` (default 1)."""
        chore = self._require_chore(chore_id)
        if days < 1:
            raise ValueError("days must be >= 1")
        chore.snoozed_until = (
            dt_util.now().date() + timedelta(days=days)
        ).isoformat()
        self._save_and_notify()
