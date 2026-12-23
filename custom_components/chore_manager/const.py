DOMAIN = "chore_manager"

# Frontend wiring. Keep these in sync with frontend/src/const.ts and build.mjs.
PANEL_URL_PATH = "chore-manager"  # sidebar route -> /chore-manager
PANEL_TITLE = "Obowiązki"
PANEL_ICON = "mdi:broom"
PANEL_ELEMENT = "chore-manager-panel"  # matches the custom element name

FRONTEND_URL_BASE = "/chore_manager_frontend"  # served static path prefix
FRONTEND_SCRIPT = "chore_manager.js"  # built bundle in frontend/

# Persistence
STORAGE_KEY = f"{DOMAIN}.data"
STORAGE_VERSION = 1
SAVE_DELAY = 1.0  # seconds; coalesces rapid edits into one write

# Runtime data keys
DATA_MANAGER = "manager"

# Dispatcher signal fired when the store changes (drives WS push + entities).
SIGNAL_UPDATE = f"{DOMAIN}_update"

# Bus events (public contract for automations / other integrations).
EVENT_UPDATED = f"{DOMAIN}_updated"
EVENT_COMPLETED = f"{DOMAIN}_completed"

# Schedule kinds supported this pass (the brief's weekly/monthly come later).
SCHEDULE_EVERY_N_DAYS = "every_n_days"
SCHEDULE_MANUAL = "manual"
SCHEDULE_KINDS = (SCHEDULE_EVERY_N_DAYS, SCHEDULE_MANUAL)

# Suggestion statuses.
STATUS_DUE = "due"
STATUS_OVERDUE = "overdue"

DEFAULT_SNOOZE_DAYS = 1

# The two managed vocabularies. Maps the wire name to the ChoreData field
# holding that list.
VOCAB_TYPE = "type"
VOCAB_ROOM = "room"
VOCAB_KINDS: dict[str, str] = {VOCAB_TYPE: "chore_types", VOCAB_ROOM: "rooms"}

# Seeded into the chore-type vocabulary the first time the store loads. Rooms
# are seeded from whatever the existing chores and history already use.
DEFAULT_CHORE_TYPES: tuple[str, ...] = (
    "sprzątanie",
    "konserwacja",
    "rośliny",
    "zwierzęta",
    "sprawy urzędowe",
)
