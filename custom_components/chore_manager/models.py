"""Data model for the chore manager.

Two record types make up the whole domain:
  * Chore     — a recurring (or manual) job in the catalog, tagged with a room
                and type. Soft-deleted via ``active=False`` so history survives.
  * LogEntry  — one completion record: who did what, when. Ad-hoc jobs are log
                entries with an empty ``chore_id`` and an ``ad_hoc_name``.

Rooms are plain strings on chores/logs (no room registry this pass).
"""

from __future__ import annotations

import dataclasses
from dataclasses import dataclass, field
from typing import Any


@dataclass
class Chore:
    id: str
    name: str
    type: str = ""  # cleaning, maintenance, plants, pets, admin…
    room: str = ""
    schedule_kind: str = "every_n_days"  # "every_n_days" | "manual"
    interval_days: int = 7
    grace_days: int = 1  # how many days past due before "overdue"
    steps: list[str] = field(default_factory=list)  # optional ordered checklist
    est_minutes: int = 0
    active: bool = True  # False = soft-deleted; history preserved
    snoozed_until: str = ""  # ISO date; suggestions skip while in the future
    created_at: str = ""


@dataclass
class LogEntry:
    id: str
    chore_id: str = ""  # empty for ad-hoc jobs
    ad_hoc_name: str = ""  # set only when chore_id is empty
    room: str = ""
    done_by: str = ""  # display name captured at completion time
    done_at: str = ""
    notes: str = ""
    duration_minutes: int = 0  # 0 = not recorded
    steps_completed: list[str] = field(default_factory=list)


@dataclass
class Tag:
    """One entry in a managed vocabulary (chore types, rooms).

    `name` is the string stored on chores and logs — it *is* the identity, so a
    rename has to cascade. An empty `color` means "derive it from the name".
    """

    name: str
    color: str = ""


def _build(cls: type, data: dict[str, Any]):
    """Construct a dataclass from a dict, ignoring unknown keys (forward-compat)."""
    names = {f.name for f in dataclasses.fields(cls)}
    return cls(**{k: v for k, v in data.items() if k in names})


@dataclass
class ChoreData:
    chores: dict[str, Chore] = field(default_factory=dict)
    logs: list[LogEntry] = field(default_factory=list)
    # Managed vocabularies, in display order.
    chore_types: list[Tag] = field(default_factory=list)
    rooms: list[Tag] = field(default_factory=list)
    # Set once the presets have been seeded. Without it, deleting every entry
    # would look identical to a fresh store and the presets would come back.
    vocab_seeded: bool = False

    def to_dict(self) -> dict[str, Any]:
        return {
            "chores": {k: dataclasses.asdict(v) for k, v in self.chores.items()},
            "logs": [dataclasses.asdict(entry) for entry in self.logs],
            "chore_types": [dataclasses.asdict(t) for t in self.chore_types],
            "rooms": [dataclasses.asdict(t) for t in self.rooms],
            "vocab_seeded": self.vocab_seeded,
        }

    @classmethod
    def from_dict(cls, raw: dict[str, Any]) -> ChoreData:
        return cls(
            chores={k: _build(Chore, v) for k, v in raw.get("chores", {}).items()},
            logs=[_build(LogEntry, entry) for entry in raw.get("logs", [])],
            chore_types=[_build(Tag, t) for t in raw.get("chore_types", [])],
            rooms=[_build(Tag, t) for t in raw.get("rooms", [])],
            vocab_seeded=bool(raw.get("vocab_seeded", False)),
        )
