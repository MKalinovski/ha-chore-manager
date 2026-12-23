import { html, css, nothing, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { HaBaseElement } from "./ha/base-element";
import { sharedStyles } from "./ha/styles";
import { callBackend, subscribeState } from "./ha/ws";
import { currentPerson, people as hassPeople, subscribeAreas } from "./ha/registry";
import type { UnsubscribeFunc } from "./ha/types";
import { CONTRAST_TEXT, PALETTE, colorFor, initial } from "./palette";
import {
  EMPTY_STATE,
  dni,
  plural,
  activeChores,
  choreById,
  formatDate,
  historyGroups,
  people as logPeople,
  pinnedChores,
  choreTypes,
  roomColor,
  rooms as usedRooms,
  statusLabel,
  stats,
  type ChoreState,
  type Tag,
  type Pivot,
  type Suggestion,
} from "./state";

type Tab = "today" | "all" | "history" | "stats";

type VocabKind = "type" | "room";

type Sheet =
  | { kind: "settings" }
  | {
      kind: "complete";
      choreId: string;
      person: string;
      steps: boolean[];
      notes: string;
      duration: number;
    }
  | { kind: "adhoc"; name: string; room: string; person: string; duration: number }
  | {
      kind: "add";
      name: string;
      room: string;
      type: string;
      interval: number;
      est: number;
      steps: string[];
    };

const ICON_GEAR =
  "M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.6 1.6 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.6 1.6 0 00-2.7 1.1V21a2 2 0 11-4 0v-.1A1.6 1.6 0 006.9 19.4l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.6 1.6 0 00-1.1-2.7H3a2 2 0 110-4h.1A1.6 1.6 0 004.6 6.9l-.1-.1a2 2 0 112.8-2.8l.1.1a1.6 1.6 0 002.7-1.1V3a2 2 0 114 0v.1a1.6 1.6 0 002.7 1.1l.1-.1a2 2 0 112.8 2.8l-.1.1a1.6 1.6 0 001.1 2.7H21a2 2 0 110 4h-.1a1.6 1.6 0 00-1.5 1z";
const ICON_PENCIL = "M4 20h4l10-10-4-4L4 16v4zM14.5 5.5l4 4";
const ICON_TRASH = "M5 7h14M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3";

const SNOOZE_REVEAL_PX = 96; // how far a row can slide open
const SNOOZE_COMMIT_PX = 60; // past this, releasing snoozes
const TOAST_MS = 2200;
const PERIOD_DAYS = { week: 7, month: 30 } as const;

/**
 * Pull a human message out of a rejection. `hass.callWS` rejects with a plain
 * `{code, message}` object rather than an Error, so `String(err)` on it yields
 * "[object Object]" — which is how the backend's reason gets lost.
 */
function errorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (err && typeof err === "object" && "message" in err) {
    return String((err as { message: unknown }).message);
  }
  return String(err);
}

// Chores app: Today (what's due, swipe to snooze), All chores (catalog + add),
// History (grouped log), Stats (who's carrying the load). State streams live
// from the backend; every mutation is a callBackend() call and the resulting
// server push re-renders us.
export class ChoreManagerPanel extends HaBaseElement {
  @property({ attribute: false }) public narrow = false;

  @state() private _state: ChoreState = EMPTY_STATE;
  @state() private _tab: Tab = "today";
  @state() private _areas: string[] = [];
  @state() private _sheet?: Sheet;
  @state() private _toast = "";

  /** Whoever the avatar in the header is pointing at; seeds each sheet. */
  @state() private _person = "";

  // Today: live swipe offset, keyed by chore id.
  @state() private _dragX: Record<string, number> = {};
  @state() private _dragging = "";

  // All chores filters
  @state() private _fRoom = "";
  @state() private _fType = "";

  // Types & rooms settings
  @state() private _newVocab: Record<VocabKind, string> = { type: "", room: "" };
  @state() private _editingVocab: { kind: VocabKind; name: string; draft: string } | null =
    null;

  // History / Stats
  @state() private _pivot: Pivot = "chore";
  @state() private _period: keyof typeof PERIOD_DAYS = "week";

  private _unsub?: Promise<UnsubscribeFunc>;
  private _unsubAreas?: Promise<UnsubscribeFunc>;
  private _toastTimer?: ReturnType<typeof setTimeout>;
  private _dragStartX = 0;

  public override connectedCallback(): void {
    super.connectedCallback();
    this._maybeSubscribe();
  }

  public override disconnectedCallback(): void {
    super.disconnectedCallback();
    void this._unsub?.then((u) => u());
    void this._unsubAreas?.then((u) => u());
    this._unsub = undefined;
    this._unsubAreas = undefined;
    clearTimeout(this._toastTimer);
  }

  protected override willUpdate(changed: Map<string, unknown>): void {
    if (changed.has("hass")) {
      this._maybeSubscribe();
      if (!this._person && this.hass)
        this._person = currentPerson(this.hass)?.name ?? this._people()[0] ?? "";
    }
  }

  private _maybeSubscribe(): void {
    if (!this.hass || this._unsub) return;
    this._unsub = subscribeState<ChoreState>(this.hass, (s) => {
      this._state = s;
    });
    this._unsubAreas = subscribeAreas(this.hass, (areas) => {
      this._areas = areas.map((a) => a.name);
    });
  }

  private _call(command: string, params: Record<string, unknown>): Promise<unknown> {
    if (!this.hass) return Promise.resolve(undefined);
    return callBackend(this.hass, command, params);
  }

  /** HA's people, plus anyone who only exists in history (e.g. via automations). */
  private _people(): string[] {
    const names = this.hass ? hassPeople(this.hass).map((p) => p.name) : [];
    const extra = logPeople(this._state).filter((n) => !names.includes(n));
    return [...names, ...extra];
  }

  /**
   * Rooms offered by the pickers: the managed vocabulary first, then HA's own
   * areas, then any room string a chore or log still carries. The vocabulary is
   * the authority; the other two keep pre-existing data reachable.
   */
  private _rooms(): string[] {
    const out: string[] = [];
    const seen = new Set<string>();
    for (const name of [
      ...this._state.rooms.map((r) => r.name),
      ...this._areas,
      ...usedRooms(this._state),
    ]) {
      const key = name.toLowerCase();
      if (name && !seen.has(key)) {
        seen.add(key);
        out.push(name);
      }
    }
    return out;
  }

  private _types(): string[] {
    return choreTypes(this._state);
  }

  private _showToast(message: string): void {
    clearTimeout(this._toastTimer);
    this._toast = message;
    this._toastTimer = setTimeout(() => (this._toast = ""), TOAST_MS);
  }

  // ---- swipe to snooze ----------------------------------------------------

  private _onDragStart(id: string, e: PointerEvent): void {
    // The Done button lives inside the swipeable row; capturing the pointer here
    // would steal its click.
    if ((e.target as HTMLElement).closest?.(".done-btn")) return;
    this._dragStartX = e.clientX;
    this._dragging = id;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  }

  private _onDragMove(id: string, e: PointerEvent): void {
    if (this._dragging !== id) return;
    const next = Math.min(0, Math.max(-SNOOZE_REVEAL_PX, e.clientX - this._dragStartX));
    this._dragX = { ...this._dragX, [id]: next };
  }

  private _onDragEnd(id: string): void {
    if (this._dragging !== id) return;
    const committed = (this._dragX[id] ?? 0) <= -SNOOZE_COMMIT_PX;
    this._dragging = "";
    this._dragX = { ...this._dragX, [id]: 0 };
    if (committed) {
      this._call("snooze", { chore_id: id, days: 1 });
      this._showToast("Odłożono o 1 dzień");
    }
  }

  // ---- sheets -------------------------------------------------------------

  private _openComplete(choreId: string): void {
    const chore = choreById(this._state, choreId);
    if (!chore) return;
    this._sheet = {
      kind: "complete",
      choreId,
      person: this._person,
      steps: chore.steps.map(() => false),
      notes: "",
      duration: chore.est_minutes,
    };
  }

  private _openAdhoc(): void {
    this._sheet = {
      kind: "adhoc",
      name: "",
      room: this._rooms()[0] ?? "",
      person: this._person,
      duration: 15,
    };
  }

  private _openAdd(): void {
    this._sheet = {
      kind: "add",
      name: "",
      room: this._rooms()[0] ?? "",
      type: this._types()[0] ?? "",
      interval: 7,
      est: 15,
      steps: [],
    };
  }

  private _patchSheet(patch: Record<string, unknown>): void {
    if (this._sheet) this._sheet = { ...this._sheet, ...patch } as Sheet;
  }

  private _saveComplete(): void {
    if (this._sheet?.kind !== "complete") return;
    const sheet = this._sheet;
    const chore = choreById(this._state, sheet.choreId);
    if (!chore) return;
    this._call("complete", {
      chore_id: sheet.choreId,
      done_by: sheet.person,
      notes: sheet.notes,
      duration_minutes: sheet.duration,
      steps_completed: chore.steps.filter((_, i) => sheet.steps[i]),
    });
    this._sheet = undefined;
    this._showToast(`Zrobione: „${chore.name}”`);
  }

  private _saveAdhoc(): void {
    if (this._sheet?.kind !== "adhoc") return;
    const { name, room, person, duration } = this._sheet;
    if (!name.trim()) return;
    this._call("complete", {
      ad_hoc_name: name.trim(),
      room,
      done_by: person,
      duration_minutes: duration,
    });
    this._sheet = undefined;
    this._showToast(`Zapisano „${name.trim()}”`);
  }

  private _saveChore(): void {
    if (this._sheet?.kind !== "add") return;
    const sheet = this._sheet;
    const name = sheet.name.trim();
    if (!name) return;
    this._call("add_chore", {
      name,
      room: sheet.room,
      chore_type: sheet.type,
      interval_days: sheet.interval,
      grace_days: 2,
      est_minutes: sheet.est,
      steps: sheet.steps.map((s) => s.trim()).filter(Boolean),
    });
    this._sheet = undefined;
    this._showToast(`Dodano „${name}”`);
  }

  private _deleteChore(id: string): void {
    const chore = choreById(this._state, id);
    this._call("delete_chore", { chore_id: id });
    if (chore) this._showToast(`Usunięto „${chore.name}” — historia zostaje`);
  }

  private _cyclePerson(): void {
    const all = this._people();
    if (all.length < 2) return;
    const i = all.indexOf(this._person);
    this._person = all[(i + 1) % all.length];
  }

  // ---- render -------------------------------------------------------------

  protected override render(): TemplateResult {
    const tabs: Array<[Tab, string]> = [
      ["today", "Dziś"],
      ["all", "Wszystkie"],
      ["history", "Historia"],
      ["stats", "Statystyki"],
    ];
    const showFab = this._tab === "today" || this._tab === "all";

    return html`
      <div class="app-header">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        <div class="title">Obowiązki</div>
        <button
          class="header-btn"
          title="Typy i pomieszczenia"
          aria-label="Zarządzaj typami i pomieszczeniami"
          @click=${this._openSettings}
        >
          ${this._icon(ICON_GEAR, 2)}
        </button>
        ${this._person
          ? html`<button
              class="avatar"
              title="Działasz jako ${this._person} — dotknij, aby zmienić"
              style=${`background:${colorFor(this._person)}`}
              @click=${this._cyclePerson}
            >
              ${initial(this._person)}
            </button>`
          : nothing}
      </div>

      <div class="tabs">
        ${tabs.map(
          ([id, label]) => html`
            <button
              class="tab ${this._tab === id ? "active" : ""}"
              @click=${() => {
                this._tab = id;
                this._sheet = undefined;
              }}
            >
              ${label}
            </button>
          `,
        )}
      </div>

      <div class="content">
        ${this._tab === "today"
          ? this._renderToday()
          : this._tab === "all"
            ? this._renderAll()
            : this._tab === "history"
              ? this._renderHistory()
              : this._renderStats()}
      </div>

      ${showFab
        ? html`<button
            class="fab"
            title=${this._tab === "today" ? "Zapisz jednorazową pracę" : "Dodaj obowiązek"}
            @click=${this._tab === "today" ? this._openAdhoc : this._openAdd}
          >
            ${this._icon("M12 5v14M5 12h14", 2.6)}
          </button>`
        : nothing}
      ${this._renderSheet()}
      ${this._toast ? html`<div class="toast">${this._toast}</div>` : nothing}
    `;
  }

  private _icon(path: string, width = 2): TemplateResult {
    return html`<svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width=${width}
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d=${path}></path>
    </svg>`;
  }

  private get _check(): TemplateResult {
    return this._icon("M4 12.5l5 5L20 6.5", 2.4);
  }

  // ---- Today --------------------------------------------------------------

  private _greeting(): string {
    const h = new Date().getHours();
    if (h < 18) return "Dzień dobry";
    return "Dobry wieczór";
  }

  private _renderToday(): TemplateResult {
    const { suggestions } = this._state;
    const overdue = suggestions.filter((s) => s.status === "overdue");
    const dueToday = suggestions.filter((s) => s.status === "due");
    const pinned = pinnedChores(this._state);
    const due = overdue.length + dueToday.length;

    if (!due && !pinned.length)
      return html`
        <div class="empty-state">
          <div class="empty-badge">${this._check}</div>
          <div class="empty-title">Wszystko zrobione</div>
          <div class="muted">Na razie nic nie czeka.</div>
        </div>
      `;

    return html`
      <div class="greeting">
        <div class="greeting-title">${this._greeting()}</div>
        <div class="muted">
          Do zrobienia: ${due}${this._person
            ? ` · kolej: ${this._person}`
            : ""}
        </div>
      </div>

      ${overdue.length
        ? html`
            ${this._sectionHeader("Zaległe", overdue.length, "overdue")}
            ${overdue.map((s) => this._renderSwipeRow(s))}
          `
        : nothing}
      ${dueToday.length
        ? html`
            ${this._sectionHeader("Na dziś", dueToday.length, "due")}
            ${dueToday.map((s) => this._renderSwipeRow(s))}
          `
        : nothing}
      ${pinned.length
        ? html`
            ${this._sectionHeader("Przypięte")}
            ${pinned.map(
              (c) => html`
                <div class="chore-row">
                  ${this._roomAvatar(c.room)}
                  <div class="main">
                    <div class="name">${c.name}</div>
                    <div class="sub">
                      ${c.room ? `${c.room} · ` : ""}bez stałego terminu
                    </div>
                  </div>
                  <button class="done-btn" title="Oznacz jako zrobione" @click=${() =>
                    this._openComplete(c.id)}>
                    ${this._check}
                  </button>
                </div>
              `,
            )}
          `
        : nothing}
    `;
  }

  private _sectionHeader(
    label: string,
    count?: number,
    tone?: "overdue" | "due",
  ): TemplateResult {
    return html`
      <div class="section ${tone ?? ""}">
        <span class="section-label">${label}</span>
        ${count === undefined
          ? nothing
          : html`<span class="section-count">${count}</span>`}
      </div>
    `;
  }

  private _roomAvatar(room: string): TemplateResult {
    return html`<div
      class="room-avatar"
      style=${`background:${roomColor(this._state, room)};color:${CONTRAST_TEXT}`}
    >
      ${initial(room)}
    </div>`;
  }

  private _renderSwipeRow(s: Suggestion): TemplateResult {
    const dx = this._dragX[s.chore_id] ?? 0;
    const dragging = this._dragging === s.chore_id;
    return html`
      <div class="swipe">
        <div class="swipe-reveal">
          ${this._icon("M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z")}
          <span>Odłóż o 1 dzień</span>
        </div>
        <div
          class="chore-row swipeable"
          style=${`transform:translateX(${dx}px);transition:${
            dragging ? "none" : "transform .25s cubic-bezier(.4,0,.2,1)"
          }`}
          @pointerdown=${(e: PointerEvent) => this._onDragStart(s.chore_id, e)}
          @pointermove=${(e: PointerEvent) => this._onDragMove(s.chore_id, e)}
          @pointerup=${() => this._onDragEnd(s.chore_id)}
          @pointercancel=${() => this._onDragEnd(s.chore_id)}
        >
          ${this._roomAvatar(s.room)}
          <div class="main">
            <div class="name">${s.name}</div>
            <div class="sub">
              ${s.room ? html`<span>${s.room}</span><span class="dot"></span>` : nothing}
              <span class=${s.status === "overdue" ? "overdue-text" : "due-text"}>
                ${statusLabel(s)}
              </span>
            </div>
          </div>
          <button class="done-btn" title="Oznacz jako zrobione" @click=${() =>
            this._openComplete(s.chore_id)}>
            ${this._check}
          </button>
        </div>
      </div>
    `;
  }

  // ---- All chores ---------------------------------------------------------

  private _chip(
    label: string,
    selected: boolean,
    onClick: () => void,
  ): TemplateResult {
    return html`<button
      class="chip ${selected ? "selected" : ""}"
      @click=${onClick}
    >
      ${label}
    </button>`;
  }

  private _renderAll(): TemplateResult {
    const chores = activeChores(this._state).filter(
      (c) =>
        (!this._fRoom || c.room === this._fRoom) &&
        (!this._fType || c.type === this._fType),
    );
    const groups = this._rooms()
      .concat("")
      .map((room) => ({ room, chores: chores.filter((c) => c.room === room) }))
      .filter((g) => g.chores.length);

    return html`
      <div class="chips">
        ${this._chip("Wszystkie pomieszczenia", !this._fRoom, () => (this._fRoom = ""))}
        ${this._rooms().map((r) =>
          this._chip(r, this._fRoom === r, () =>
            (this._fRoom = this._fRoom === r ? "" : r),
          ),
        )}
      </div>
      <div class="chips">
        ${this._chip("Wszystkie typy", !this._fType, () => (this._fType = ""))}
        ${this._types().map((t) =>
          this._chip(t, this._fType === t, () =>
            (this._fType = this._fType === t ? "" : t),
          ),
        )}
      </div>

      ${groups.length === 0
        ? html`<p class="empty">Żaden obowiązek nie pasuje do filtrów.</p>`
        : groups.map(
            (g) => html`
              <div class="section">
                <span class="room-dot" style=${`background:${colorFor(g.room)}`}></span>
                <span class="section-label plain">${g.room || "Bez pomieszczenia"}</span>
                <span class="section-count muted">${g.chores.length}</span>
              </div>
              ${g.chores.map(
                (c) => html`
                  <div class="chore-row compact">
                    <div class="main">
                      <div class="name">${c.name}</div>
                      <div class="sub">
                        ${c.type ? `${c.type} · ` : ""}${c.schedule_kind === "manual"
                          ? "bez stałego terminu"
                          : `co ${dni(c.interval_days)}`}${c.snoozed_until
                          ? ` · odłożone do ${formatDate(c.snoozed_until)}`
                          : ""}
                      </div>
                    </div>
                    <ha-icon-button
                      .path=${"M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z"}
                      title="Usuń (historia zostaje)"
                      @click=${() => this._deleteChore(c.id)}
                    ></ha-icon-button>
                  </div>
                `,
              )}
            `,
          )}
    `;
  }

  // ---- History ------------------------------------------------------------

  private _renderHistory(): TemplateResult {
    const pivots: Array<[Pivot, string]> = [
      ["chore", "Wg obowiązku"],
      ["room", "Wg pomieszczenia"],
      ["person", "Wg osoby"],
    ];
    const groups = historyGroups(this._state, this._pivot);

    return html`
      <div class="segmented">
        ${pivots.map(
          ([id, label]) => html`
            <button
              class="segment ${this._pivot === id ? "active" : ""}"
              @click=${() => (this._pivot = id)}
            >
              ${label}
            </button>
          `,
        )}
      </div>

      ${groups.length === 0
        ? html`<p class="empty">Brak historii.</p>`
        : groups.map(
            (g) => html`
              <div class="section">
                <div
                  class="group-avatar"
                  style=${`background:${colorFor(g.key)};color:${CONTRAST_TEXT}`}
                >
                  ${initial(g.label)}
                </div>
                <span class="section-label plain">${g.label}</span>
                <span class="section-count muted">${g.entries.length}</span>
              </div>
              ${g.entries.map(
                (e) => html`
                  <div class="log-row">
                    <div class="name">${e.title}</div>
                    <div class="sub">${e.sub}</div>
                  </div>
                `,
              )}
            `,
          )}
    `;
  }

  // ---- Stats --------------------------------------------------------------

  private _renderStats(): TemplateResult {
    const periods: Array<[keyof typeof PERIOD_DAYS, string]> = [
      ["week", "Ten tydzień"],
      ["month", "Ten miesiąc"],
    ];
    const s = stats(this._state, PERIOD_DAYS[this._period], this._people());
    const segments = s.perPerson.filter((p) => p.pct > 0);

    return html`
      <div class="chips">
        ${periods.map(([id, label]) =>
          this._chip(label, this._period === id, () => (this._period = id)),
        )}
      </div>

      <div class="stat-tiles">
        <div class="tile">
          <div class="stat-value">${s.count}</div>
          <div class="muted">Wykonane</div>
        </div>
        <div class="tile">
          <div class="stat-value">${s.minutes}</div>
          <div class="muted">Minuty pracy</div>
        </div>
      </div>

      <div class="section">
        <span class="section-label">Podział pracy</span>
      </div>
      ${segments.length
        ? html`<div class="balance">
            ${segments.map(
              (p) =>
                html`<div
                  style=${`width:${p.pct}%;background:${colorFor(p.name)}`}
                  title=${`${p.name} · ${p.pct}%`}
                ></div>`,
            )}
          </div>`
        : html`<p class="empty">Nic nie wykonano w tym okresie.</p>`}

      ${s.perPerson.map(
        (p) => html`
          <div class="chore-row">
            <div
              class="person-avatar"
              style=${`background:${colorFor(p.name)};color:${CONTRAST_TEXT}`}
            >
              ${initial(p.name)}
            </div>
            <div class="main">
              <div class="name">${p.name}</div>
              <div class="sub">wykonane: ${p.count} · ${p.minutes} min</div>
            </div>
            <div class="pct" style=${`color:${colorFor(p.name)}`}>${p.pct}%</div>
          </div>
        `,
      )}
    `;
  }

  // ---- Types & rooms settings ---------------------------------------------

  private _openSettings = (): void => {
    this._newVocab = { type: "", room: "" };
    this._editingVocab = null;
    this._sheet = { kind: "settings" };
  };

  /** Run a vocabulary mutation, surfacing the backend's refusal as a toast. */
  private async _vocabOp(op: Promise<unknown>, ok?: string): Promise<boolean> {
    try {
      await op;
      if (ok) this._showToast(ok);
      return true;
    } catch (err) {
      this._showToast(errorMessage(err) || "Nie udało się");
      return false;
    }
  }

  private _renderSettingsSheet(): TemplateResult {
    return html`
      <div class="sheet-title">Typy i pomieszczenia</div>
      <div class="sheet-sub">
        Nowa nazwa trafia do wszystkich obowiązków i wpisów historii. Nie można
        usunąć niczego, co jest w użyciu.
      </div>
      ${this._renderVocabSection("type", "Typy obowiązków", this._state.chore_types)}
      ${this._renderVocabSection("room", "Pomieszczenia", this._state.rooms)}
      <div class="vocab-close">
        <button class="linkbtn" @click=${() => (this._sheet = undefined)}>Zamknij</button>
      </div>
    `;
  }

  private _renderVocabSection(
    kind: VocabKind,
    heading: string,
    entries: Tag[],
  ): TemplateResult {
    return html`
      ${this._label(heading)}
      <div class="new-vocab">
        <input
          placeholder=${kind === "type" ? "Nowy typ…" : "Nowe pomieszczenie…"}
          aria-label=${kind === "type" ? "Nazwa nowego typu" : "Nazwa nowego pomieszczenia"}
          .value=${this._newVocab[kind]}
          @input=${(e: Event) =>
            (this._newVocab = {
              ...this._newVocab,
              [kind]: (e.target as HTMLInputElement).value,
            })}
          @keydown=${(e: KeyboardEvent) => e.key === "Enter" && this._addVocab(kind)}
        />
        <button
          class="vocab-add"
          ?disabled=${!this._newVocab[kind].trim()}
          @click=${() => this._addVocab(kind)}
        >
          Dodaj
        </button>
      </div>
      ${entries.length === 0
        ? html`<p class="empty">Jeszcze nic tu nie ma.</p>`
        : entries.map((entry) => this._renderVocabRow(kind, entry))}
    `;
  }

  private _renderVocabRow(kind: VocabKind, entry: Tag): TemplateResult {
    const color = entry.color || colorFor(entry.name);
    const editing =
      this._editingVocab?.kind === kind && this._editingVocab.name === entry.name;

    if (editing) {
      return html`
        <div class="vocab-row editing">
          <input
            aria-label="Nazwa"
            .value=${this._editingVocab!.draft}
            @input=${(e: Event) =>
              (this._editingVocab = {
                kind,
                name: entry.name,
                draft: (e.target as HTMLInputElement).value,
              })}
            @keydown=${(e: KeyboardEvent) =>
              e.key === "Enter" && this._commitVocabRename(kind, entry.name)}
          />
          <div class="swatches">
            ${PALETTE.map(
              (c) => html`<button
                class="swatch ${color.toLowerCase() === c.toLowerCase() ? "on" : ""}"
                style=${`background:${c}`}
                aria-label=${`Kolor ${c}`}
                @click=${() => this._setVocabColor(kind, entry.name, c)}
              ></button>`,
            )}
            <button
              class="swatch auto ${!entry.color ? "on" : ""}"
              title="Kolor automatyczny"
              aria-label="Kolor automatyczny"
              @click=${() => this._setVocabColor(kind, entry.name, "")}
            >
              A
            </button>
          </div>
          <button class="linkbtn" @click=${() => this._commitVocabRename(kind, entry.name)}>
            Gotowe
          </button>
        </div>
      `;
    }

    const usageLabel = entry.usage
      ? `${entry.usage} ${plural(entry.usage, "obowiązek", "obowiązki", "obowiązków")}`
      : "nieużywane";

    return html`
      <div class="vocab-row">
        <span class="vocab-pill" style=${`background:${color};color:${CONTRAST_TEXT}`}>
          ${entry.name}
        </span>
        <span class="vocab-usage">${usageLabel}</span>
        <button
          class="iconbtn"
          title="Zmień nazwę lub kolor"
          aria-label=${`Edytuj ${entry.name}`}
          @click=${() => (this._editingVocab = { kind, name: entry.name, draft: entry.name })}
        >
          ${this._icon(ICON_PENCIL, 2)}
        </button>
        <button
          class="iconbtn"
          title=${entry.usage ? "W użyciu — najpierw zmień to w obowiązkach" : "Usuń"}
          aria-label=${`Usuń ${entry.name}`}
          ?disabled=${!!entry.usage}
          @click=${() => this._deleteVocab(kind, entry.name)}
        >
          ${this._icon(ICON_TRASH, 2)}
        </button>
      </div>
    `;
  }

  private async _addVocab(kind: VocabKind): Promise<void> {
    const name = this._newVocab[kind].trim();
    if (!name) return;
    if (await this._vocabOp(this._call("add_vocab", { kind, name }), `Dodano „${name}”`)) {
      this._newVocab = { ...this._newVocab, [kind]: "" };
    }
  }

  private async _commitVocabRename(kind: VocabKind, original: string): Promise<void> {
    const draft = this._editingVocab?.draft.trim() ?? "";
    if (!draft || draft === original) {
      this._editingVocab = null;
      return;
    }
    if (await this._vocabOp(this._call("update_vocab", { kind, name: original, new_name: draft }))) {
      this._editingVocab = null;
    }
  }

  private async _setVocabColor(kind: VocabKind, name: string, color: string): Promise<void> {
    await this._vocabOp(this._call("update_vocab", { kind, name, color }));
  }

  private async _deleteVocab(kind: VocabKind, name: string): Promise<void> {
    await this._vocabOp(this._call("delete_vocab", { kind, name }), `Usunięto „${name}”`);
  }

  // ---- Sheets -------------------------------------------------------------

  private _renderSheet(): TemplateResult | typeof nothing {
    if (!this._sheet) return nothing;
    const sheet = this._sheet;
    return html`
      <div class="backdrop" @click=${() => (this._sheet = undefined)}></div>
      <div class="sheet" role="dialog" aria-modal="true">
        <div class="grabber"></div>
        ${sheet.kind === "complete"
          ? this._renderCompleteSheet(sheet)
          : sheet.kind === "adhoc"
            ? this._renderAdhocSheet(sheet)
            : sheet.kind === "settings"
              ? this._renderSettingsSheet()
              : this._renderAddSheet(sheet)}
      </div>
    `;
  }

  private _personChips(
    selected: string,
    onPick: (name: string) => void,
  ): TemplateResult {
    const all = this._people();
    if (!all.length)
      return html`<p class="empty">
        W Home Assistant nie ma jeszcze osób — wykonania nie będą przypisane.
      </p>`;
    return html`
      <div class="person-chips">
        ${all.map(
          (name) => html`
            <button
              class="person-chip ${selected === name ? "selected" : ""}"
              style=${selected === name ? `border-color:${colorFor(name)}` : ""}
              @click=${() => onPick(name)}
            >
              <span
                class="person-avatar sm"
                style=${`background:${colorFor(name)};color:${CONTRAST_TEXT}`}
              >
                ${initial(name)}
              </span>
              <span>${name}</span>
            </button>
          `,
        )}
      </div>
    `;
  }

  private _stepper(
    value: number,
    unit: string,
    onChange: (next: number) => void,
    step = 5,
    min = 0,
  ): TemplateResult {
    return html`
      <div class="stepper">
        <button @click=${() => onChange(Math.max(min, value - step))}>−</button>
        <div class="stepper-value">${value}${unit ? ` ${unit}` : ""}</div>
        <button @click=${() => onChange(value + step)}>+</button>
      </div>
    `;
  }

  private _label(text: string): TemplateResult {
    return html`<div class="field-label">${text}</div>`;
  }

  private _renderCompleteSheet(
    sheet: Extract<Sheet, { kind: "complete" }>,
  ): TemplateResult {
    const chore = choreById(this._state, sheet.choreId);
    if (!chore) return html`<p class="empty">Ten obowiązek już nie istnieje.</p>`;

    return html`
      <div class="sheet-title">${chore.name}</div>
      <div class="muted sheet-sub">Oznacz jako zrobione</div>

      ${this._label("Kto to zrobił")}
      ${this._personChips(sheet.person, (person) => this._patchSheet({ person }))}

      ${chore.steps.length
        ? html`
            ${this._label("Lista kroków")}
            ${chore.steps.map(
              (text, i) => html`
                <button
                  class="step ${sheet.steps[i] ? "checked" : ""}"
                  @click=${() => {
                    const steps = [...sheet.steps];
                    steps[i] = !steps[i];
                    this._patchSheet({ steps });
                  }}
                >
                  <span class="checkbox">${sheet.steps[i] ? this._check : nothing}</span>
                  <span class="step-text">${text}</span>
                </button>
              `,
            )}
          `
        : nothing}

      ${this._label("Notatka (opcjonalnie)")}
      <textarea
        placeholder="Coś wartego zapisania…"
        .value=${sheet.notes}
        @input=${(e: Event) =>
          this._patchSheet({ notes: (e.target as HTMLTextAreaElement).value })}
      ></textarea>

      ${this._label("Czas trwania")}
      ${this._stepper(sheet.duration, "min", (duration) =>
        this._patchSheet({ duration }),
      )}

      <button class="primary" @click=${this._saveComplete}>Zrobione</button>
    `;
  }

  private _renderAdhocSheet(
    sheet: Extract<Sheet, { kind: "adhoc" }>,
  ): TemplateResult {
    return html`
      <div class="sheet-title">Zapisz jednorazową pracę</div>
      <input
        placeholder="Co zostało zrobione?"
        .value=${sheet.name}
        @input=${(e: Event) =>
          this._patchSheet({ name: (e.target as HTMLInputElement).value })}
      />

      ${this._label("Pomieszczenie")}
      <div class="chips">
        ${this._rooms().map((r) =>
          this._chip(r, sheet.room === r, () => this._patchSheet({ room: r })),
        )}
      </div>

      ${this._label("Kto to zrobił")}
      ${this._personChips(sheet.person, (person) => this._patchSheet({ person }))}

      ${this._label("Czas trwania")}
      ${this._stepper(sheet.duration, "min", (duration) =>
        this._patchSheet({ duration }),
      )}

      <button
        class="primary"
        ?disabled=${!sheet.name.trim()}
        @click=${this._saveAdhoc}
      >
        Zapisz
      </button>
    `;
  }

  private _renderAddSheet(
    sheet: Extract<Sheet, { kind: "add" }>,
  ): TemplateResult {
    return html`
      <div class="sheet-title">Dodaj obowiązek</div>
      <input
        placeholder="Nazwa obowiązku…"
        .value=${sheet.name}
        @input=${(e: Event) =>
          this._patchSheet({ name: (e.target as HTMLInputElement).value })}
      />

      ${this._label("Pomieszczenie")}
      <div class="chips">
        ${this._rooms().map((r) =>
          this._chip(r, sheet.room === r, () => this._patchSheet({ room: r })),
        )}
      </div>

      ${this._label("Typ")}
      <div class="chips">
        ${this._types().map((t) =>
          this._chip(t, sheet.type === t, () => this._patchSheet({ type: t })),
        )}
      </div>

      <div class="two-up">
        <div>
          ${this._label("Co ile dni")}
          ${this._stepper(
            sheet.interval,
            "",
            (interval) => this._patchSheet({ interval }),
            1,
            1,
          )}
        </div>
        <div>
          ${this._label("Szacowane minuty")}
          ${this._stepper(sheet.est, "", (est) => this._patchSheet({ est }), 5, 5)}
        </div>
      </div>

      ${this._label("Lista kroków (opcjonalnie)")}
      ${sheet.steps.map(
        (text, i) => html`
          <div class="step-edit">
            <input
              placeholder="Krok…"
              .value=${text}
              @input=${(e: Event) => {
                const steps = [...sheet.steps];
                steps[i] = (e.target as HTMLInputElement).value;
                this._patchSheet({ steps });
              }}
            />
            <button
              class="step-remove"
              title="Usuń krok"
              @click=${() =>
                this._patchSheet({ steps: sheet.steps.filter((_, j) => j !== i) })}
            >
              ×
            </button>
          </div>
        `,
      )}
      <button
        class="link"
        @click=${() => this._patchSheet({ steps: [...sheet.steps, ""] })}
      >
        + Dodaj krok
      </button>

      <button
        class="primary"
        ?disabled=${!sheet.name.trim()}
        @click=${this._saveChore}
      >
        Dodaj obowiązek
      </button>
    `;
  }

  static override styles = [
    sharedStyles,
    css`
      :host {
        display: block;
        /* HA wraps custom panels in <ha-panel-custom>, which has no height of
           its own, so 100% would collapse to the content height. */
        min-height: 100vh;
        min-height: 100dvh;
        background: var(--primary-background-color);
        --chore-accent: var(--primary-color);
        --chore-on-accent: var(--text-primary-color, #fff);
        --chore-surface: var(--card-background-color);
        --chore-inset: var(--secondary-background-color);
      }

      /* ---- chrome ---- */
      .app-header {
        display: flex;
        align-items: center;
        height: 56px;
        padding: 0 12px;
        gap: 12px;
        background: var(--app-header-background-color, var(--primary-color));
        color: var(--app-header-text-color, var(--text-primary-color, #fff));
        --mdc-icon-button-size: 40px;
      }
      .app-header .title {
        font-size: 20px;
        flex: 1 1 auto;
      }
      .avatar {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        border: none;
        font: inherit;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        flex: 0 0 auto;
        /* Sits on a palette fill, so it needs the palette's contrast color. */
        color: #0d1013;
      }
      .tabs {
        display: flex;
        border-bottom: 1px solid var(--divider-color);
        background: var(--primary-background-color);
      }
      .tab {
        flex: 1 1 0;
        font: inherit;
        font-size: 0.8rem;
        font-weight: 600;
        border: none;
        background: none;
        color: var(--secondary-text-color);
        padding: 12px 2px 10px;
        cursor: pointer;
        box-shadow: inset 0 -2px 0 0 transparent;
      }
      .tab.active {
        color: var(--chore-accent);
        box-shadow: inset 0 -2px 0 0 var(--chore-accent);
      }
      .content {
        padding: 16px 16px 96px;
        max-width: 700px;
        margin: 0 auto;
      }

      /* ---- shared bits ---- */
      .greeting {
        margin-bottom: 18px;
      }
      .greeting-title {
        font-size: 1.3rem;
        font-weight: 600;
      }
      .section {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 18px 0 10px;
      }
      .section:first-child {
        margin-top: 4px;
      }
      .section-label {
        font-size: 0.75rem;
        font-weight: 700;
        letter-spacing: 0.05em;
        text-transform: uppercase;
        color: var(--secondary-text-color);
      }
      .section-label.plain {
        font-size: 0.82rem;
        letter-spacing: normal;
        text-transform: none;
        color: var(--primary-text-color);
      }
      .section-count {
        font-size: 0.72rem;
        font-weight: 600;
        padding: 1px 8px;
        border-radius: 9px;
      }
      .section.overdue .section-label,
      .section.overdue .section-count {
        color: var(--error-color);
      }
      .section.overdue .section-count {
        background: color-mix(in srgb, var(--error-color) 15%, transparent);
      }
      .section.due .section-label,
      .section.due .section-count {
        color: var(--warning-color);
      }
      .section.due .section-count {
        background: color-mix(in srgb, var(--warning-color) 15%, transparent);
      }
      .room-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        flex: 0 0 auto;
      }

      .chore-row {
        display: flex;
        align-items: center;
        gap: 12px;
        background: var(--chore-surface);
        border: 1px solid var(--divider-color);
        border-radius: 14px;
        padding: 12px 13px;
        margin-bottom: 9px;
      }
      .chore-row.compact {
        padding: 11px 12px;
        margin-bottom: 8px;
      }
      .log-row {
        background: var(--chore-surface);
        border: 1px solid var(--divider-color);
        border-radius: 12px;
        padding: 10px 12px;
        margin-bottom: 7px;
      }
      .main {
        flex: 1 1 auto;
        min-width: 0;
      }
      .name {
        font-size: 0.95rem;
        font-weight: 500;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .sub {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 0.8rem;
        color: var(--secondary-text-color);
        margin-top: 2px;
      }
      .dot {
        width: 3px;
        height: 3px;
        border-radius: 50%;
        background: var(--secondary-text-color);
        flex: 0 0 auto;
      }
      .overdue-text {
        color: var(--error-color);
        font-weight: 600;
      }
      .due-text {
        color: var(--warning-color);
        font-weight: 600;
      }
      .room-avatar,
      .person-avatar,
      .group-avatar {
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        flex: 0 0 auto;
      }
      .room-avatar {
        width: 38px;
        height: 38px;
        border-radius: 11px;
        font-size: 0.88rem;
      }
      .person-avatar {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        font-size: 0.82rem;
      }
      .person-avatar.sm {
        width: 24px;
        height: 24px;
        font-size: 0.7rem;
      }
      .group-avatar {
        width: 26px;
        height: 26px;
        border-radius: 8px;
        font-size: 0.7rem;
      }
      .done-btn {
        width: 44px;
        height: 44px;
        border-radius: 50%;
        border: none;
        flex: 0 0 auto;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        background: color-mix(in srgb, var(--success-color) 20%, transparent);
        color: var(--success-color);
      }
      .done-btn svg {
        width: 20px;
        height: 20px;
      }
      ha-icon-button {
        --mdc-icon-button-size: 40px;
        color: var(--secondary-text-color);
        flex: 0 0 auto;
      }

      /* ---- swipe to snooze ---- */
      .swipe {
        position: relative;
        border-radius: 14px;
        overflow: hidden;
        margin-bottom: 9px;
      }
      .swipe .chore-row {
        margin-bottom: 0;
        position: relative;
        touch-action: pan-y;
      }
      .swipe-reveal {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 7px;
        padding-right: 22px;
        font-size: 0.8rem;
        font-weight: 600;
        background: color-mix(in srgb, var(--info-color, var(--primary-color)) 25%, var(--chore-surface));
        color: var(--info-color, var(--primary-color));
      }
      .swipe-reveal svg {
        width: 15px;
        height: 15px;
      }

      /* ---- chips & segments ---- */
      .chips {
        display: flex;
        gap: 8px;
        overflow-x: auto;
        padding-bottom: 10px;
      }
      .chip {
        flex: 0 0 auto;
        font: inherit;
        font-size: 0.78rem;
        font-weight: 600;
        border-radius: 16px;
        padding: 6px 13px;
        cursor: pointer;
        white-space: nowrap;
        border: 1px solid var(--divider-color);
        background: transparent;
        color: var(--primary-text-color);
      }
      .chip.selected {
        border-color: var(--chore-accent);
        background: color-mix(in srgb, var(--chore-accent) 15%, transparent);
        color: var(--chore-accent);
      }
      .segmented {
        display: flex;
        background: var(--chore-surface);
        border-radius: 12px;
        padding: 3px;
        margin-bottom: 16px;
      }
      .segment {
        flex: 1 1 0;
        font: inherit;
        font-size: 0.78rem;
        font-weight: 600;
        border: none;
        border-radius: 9px;
        padding: 8px 4px;
        cursor: pointer;
        background: transparent;
        color: var(--primary-text-color);
      }
      .segment.active {
        background: var(--chore-accent);
        color: var(--chore-on-accent);
      }

      /* ---- stats ---- */
      .stat-tiles {
        display: flex;
        gap: 10px;
        margin-bottom: 4px;
      }
      .tile {
        flex: 1 1 0;
        background: var(--chore-surface);
        border: 1px solid var(--divider-color);
        border-radius: 14px;
        padding: 14px;
      }
      .stat-value {
        font-size: 1.4rem;
        font-weight: 700;
      }
      .balance {
        display: flex;
        height: 14px;
        border-radius: 7px;
        overflow: hidden;
        margin-bottom: 12px;
        background: var(--chore-inset);
      }
      .pct {
        font-size: 1rem;
        font-weight: 700;
        flex: 0 0 auto;
      }

      /* ---- empty states ---- */
      .empty {
        color: var(--secondary-text-color);
        padding: 24px 4px;
        text-align: center;
      }
      .empty-state {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
        padding: 56px 24px 0;
        text-align: center;
      }
      .empty-badge {
        width: 56px;
        height: 56px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        background: color-mix(in srgb, var(--success-color) 20%, transparent);
        color: var(--success-color);
      }
      .empty-badge svg {
        width: 26px;
        height: 26px;
      }
      .empty-title {
        font-size: 1rem;
        font-weight: 600;
      }

      /* ---- fab ---- */
      .fab {
        position: fixed;
        right: 18px;
        bottom: 22px;
        width: 56px;
        height: 56px;
        border-radius: 50%;
        border: none;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 20;
        background: var(--chore-accent);
        color: var(--chore-on-accent);
        box-shadow: 0 6px 16px
          color-mix(in srgb, var(--chore-accent) 40%, transparent);
      }
      .fab svg {
        width: 24px;
        height: 24px;
      }

      /* ---- sheet ---- */
      .backdrop {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.55);
        z-index: 40;
        animation: backdropIn 0.18s ease;
      }
      .sheet {
        position: fixed;
        left: 0;
        right: 0;
        bottom: 0;
        margin: 0 auto;
        max-width: 700px;
        max-height: 82%;
        overflow-y: auto;
        z-index: 41;
        box-sizing: border-box;
        padding: 10px 20px 26px;
        border-radius: 20px 20px 0 0;
        background: var(--chore-surface);
        box-shadow: 0 -10px 30px rgba(0, 0, 0, 0.5);
        animation: sheetUp 0.22s cubic-bezier(0.32, 0.72, 0.35, 1);
      }
      .grabber {
        width: 36px;
        height: 4px;
        border-radius: 2px;
        background: var(--divider-color);
        margin: 6px auto 16px;
      }
      .sheet-title {
        font-size: 1.05rem;
        font-weight: 600;
      }
      .sheet-sub {
        margin-bottom: 16px;
      }
      .field-label {
        font-size: 0.75rem;
        font-weight: 700;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--secondary-text-color);
        margin: 14px 0 8px;
      }
      input,
      textarea {
        width: 100%;
        box-sizing: border-box;
        font: inherit;
        font-size: 0.9rem;
        color: var(--primary-text-color);
        background: var(--chore-inset);
        border: 1px solid var(--divider-color);
        border-radius: 10px;
        padding: 11px 12px;
      }
      textarea {
        min-height: 56px;
        resize: none;
      }
      input:focus,
      textarea:focus {
        outline: none;
        border-color: var(--chore-accent);
      }
      .two-up {
        display: flex;
        gap: 20px;
      }
      .two-up > div {
        flex: 1 1 0;
      }
      .person-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .person-chip {
        display: flex;
        align-items: center;
        gap: 7px;
        font: inherit;
        font-size: 0.82rem;
        font-weight: 600;
        color: var(--primary-text-color);
        border: 1.5px solid var(--divider-color);
        background: transparent;
        border-radius: 20px;
        padding: 6px 12px 6px 6px;
        cursor: pointer;
      }
      .person-chip.selected {
        background: color-mix(in srgb, var(--primary-text-color) 6%, transparent);
      }
      .step {
        width: 100%;
        display: flex;
        align-items: center;
        gap: 10px;
        font: inherit;
        text-align: left;
        background: var(--chore-inset);
        border: none;
        border-radius: 10px;
        padding: 10px 12px;
        margin-bottom: 6px;
        cursor: pointer;
        color: var(--primary-text-color);
      }
      .checkbox {
        width: 19px;
        height: 19px;
        border-radius: 5px;
        border: 1.6px solid var(--divider-color);
        flex: 0 0 auto;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .step.checked .checkbox {
        background: var(--chore-accent);
        border-color: var(--chore-accent);
        color: var(--chore-on-accent);
      }
      .checkbox svg {
        width: 12px;
        height: 12px;
      }
      .step.checked .step-text {
        text-decoration: line-through;
        color: var(--secondary-text-color);
      }
      .step-edit {
        display: flex;
        gap: 8px;
        margin-bottom: 7px;
      }
      .step-remove {
        width: 34px;
        height: 34px;
        flex: 0 0 auto;
        border: none;
        border-radius: 9px;
        font-size: 1rem;
        cursor: pointer;
        background: var(--chore-inset);
        color: var(--secondary-text-color);
      }
      .stepper {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .stepper button {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        font: inherit;
        font-size: 1.1rem;
        cursor: pointer;
        border: 1px solid var(--divider-color);
        background: var(--chore-inset);
        color: var(--primary-text-color);
      }
      .stepper-value {
        font-size: 0.95rem;
        font-weight: 600;
        min-width: 64px;
        text-align: center;
      }
      button.primary {
        width: 100%;
        margin-top: 22px;
        border: none;
        border-radius: 14px;
        padding: 15px;
        font: inherit;
        font-size: 0.98rem;
        font-weight: 700;
        cursor: pointer;
        background: var(--chore-accent);
        color: var(--chore-on-accent);
      }
      button.primary[disabled] {
        opacity: 0.45;
        cursor: default;
      }
      button.link {
        background: none;
        border: none;
        font: inherit;
        font-size: 0.82rem;
        font-weight: 600;
        color: var(--chore-accent);
        cursor: pointer;
        padding: 4px 0 8px;
      }

      /* ---- toast ---- */
      .header-btn {
        width: 40px;
        height: 40px;
        border: none;
        background: none;
        color: inherit;
        cursor: pointer;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        flex: 0 0 auto;
      }
      .header-btn:hover {
        background: rgba(255, 255, 255, 0.12);
      }
      .new-vocab {
        display: flex;
        gap: 8px;
        align-items: center;
      }
      .new-vocab input {
        flex: 1 1 auto;
      }
      .vocab-add {
        flex: 0 0 auto;
        font: inherit;
        font-weight: 600;
        border: none;
        border-radius: 10px;
        padding: 0 18px;
        min-height: 44px;
        cursor: pointer;
        background: var(--primary-color);
        color: var(--text-primary-color, #fff);
      }
      .vocab-row {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 0;
        border-bottom: 1px solid var(--divider-color);
      }
      .vocab-row:last-of-type {
        border-bottom: none;
      }
      .vocab-row.editing {
        flex-wrap: wrap;
      }
      .vocab-row.editing input {
        flex: 1 1 180px;
      }
      .vocab-pill {
        font-size: 0.72rem;
        font-weight: 700;
        padding: 3px 10px;
        border-radius: 10px;
        text-transform: capitalize;
      }
      .vocab-usage {
        flex: 1 1 auto;
        text-align: right;
        font-size: 0.78rem;
        color: var(--secondary-text-color);
      }
      .iconbtn {
        width: 40px;
        height: 40px;
        border: none;
        background: none;
        color: var(--secondary-text-color);
        cursor: pointer;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        flex: 0 0 auto;
      }
      .iconbtn:hover {
        background: var(--secondary-background-color);
      }
      .iconbtn[disabled],
      .vocab-add[disabled] {
        opacity: 0.35;
        cursor: default;
      }
      .iconbtn[disabled]:hover {
        background: none;
      }
      .swatches {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        flex: 1 1 100%;
      }
      .swatch {
        width: 26px;
        height: 26px;
        border-radius: 50%;
        border: 2px solid transparent;
        cursor: pointer;
        padding: 0;
        font: inherit;
        font-size: 0.7rem;
        font-weight: 700;
      }
      .swatch.on {
        border-color: var(--primary-text-color);
      }
      .swatch.auto {
        background: var(--secondary-background-color);
        color: var(--secondary-text-color);
        border-color: var(--divider-color);
      }
      .swatch.auto.on {
        border-color: var(--primary-text-color);
      }
      .linkbtn {
        background: none;
        border: none;
        font: inherit;
        font-weight: 600;
        color: var(--primary-color);
        cursor: pointer;
        padding: 6px 0;
      }
      .vocab-close {
        display: flex;
        justify-content: flex-end;
        margin-top: 12px;
      }

      .toast {
        position: fixed;
        left: 50%;
        bottom: 24px;
        transform: translateX(-50%);
        z-index: 50;
        white-space: nowrap;
        font-size: 0.82rem;
        padding: 11px 18px;
        border-radius: 24px;
        background: var(--chore-inset);
        color: var(--primary-text-color);
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.4);
        animation: toastIn 0.2s ease;
      }

      @keyframes toastIn {
        from {
          opacity: 0;
          transform: translate(-50%, 12px);
        }
        to {
          opacity: 1;
          transform: translate(-50%, 0);
        }
      }
      @keyframes sheetUp {
        from {
          transform: translateY(100%);
        }
        to {
          transform: translateY(0);
        }
      }
      @keyframes backdropIn {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .toast,
        .sheet,
        .backdrop {
          animation: none;
        }
      }
    `,
  ];
}
