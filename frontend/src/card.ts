import { html, css, nothing, type TemplateResult } from "lit";
import { state } from "lit/decorators.js";
import { HaBaseElement } from "./ha/base-element";
import { sharedStyles } from "./ha/styles";
import { callBackend, subscribeState } from "./ha/ws";
import { currentPerson } from "./ha/registry";
import type { LovelaceCard, LovelaceCardConfig, UnsubscribeFunc } from "./ha/types";
import { EMPTY_STATE, type ChoreState } from "./state";

interface ChoreCardConfig extends LovelaceCardConfig {
  title?: string;
  /** How many chores to list before truncating. */
  max?: number;
}

const DEFAULT_MAX = 4;

// Dashboard card: chores due/overdue today, completable in place. A tap here is
// a quick-complete — no checklist, no notes — attributed to the logged-in user
// and timed at the chore's estimate. The panel's sheet is where the detail goes.
export class ChoreManagerCard extends HaBaseElement implements LovelaceCard {
  @state() private _config?: ChoreCardConfig;
  @state() private _state: ChoreState = EMPTY_STATE;

  private _unsub?: Promise<UnsubscribeFunc>;

  public setConfig(config: ChoreCardConfig): void {
    this._config = config;
  }

  public getCardSize(): number {
    return 1 + Math.min(this._visible().length, 8);
  }

  public static getStubConfig(): ChoreCardConfig {
    return { type: "custom:chore-manager-card" };
  }

  public override connectedCallback(): void {
    super.connectedCallback();
    this._maybeSubscribe();
  }

  public override disconnectedCallback(): void {
    super.disconnectedCallback();
    void this._unsub?.then((u) => u());
    this._unsub = undefined;
  }

  protected override willUpdate(changed: Map<string, unknown>): void {
    if (changed.has("hass")) this._maybeSubscribe();
  }

  private _maybeSubscribe(): void {
    if (!this.hass || this._unsub) return;
    this._unsub = subscribeState<ChoreState>(this.hass, (s) => {
      this._state = s;
    });
  }

  private _visible() {
    return this._state.suggestions.slice(0, this._config?.max ?? DEFAULT_MAX);
  }

  private _complete(choreId: string): void {
    if (!this.hass) return;
    const chore = this._state.chores.find((c) => c.id === choreId);
    void callBackend(this.hass, "complete", {
      chore_id: choreId,
      done_by: currentPerson(this.hass)?.name ?? this.hass.user?.name ?? "",
      duration_minutes: chore?.est_minutes ?? 0,
    });
  }

  protected override render(): TemplateResult | typeof nothing {
    if (!this._config || !this.hass) return nothing;
    const all = this._state.suggestions;
    const shown = this._visible();

    return html`
      <ha-card>
        <div class="header">
          <span>${this._config.title ?? "Obowiązki na dziś"}</span>
          <span class="count muted">${all.length}</span>
        </div>
        <div class="card-content">
          ${all.length === 0
            ? html`<p class="muted empty">Nic nie czeka. Dobra robota.</p>`
            : shown.map(
                (s) => html`
                  <div class="row">
                    <span class="name">
                      <span class="text">${s.name}</span>
                      ${s.status === "overdue"
                        ? html`<span class="od">${-s.due_in_days} d</span>`
                        : nothing}
                    </span>
                    <button class="done" @click=${() => this._complete(s.chore_id)}>
                      Zrobione
                    </button>
                  </div>
                `,
              )}
          ${all.length > shown.length
            ? html`<div class="more muted">
                +${all.length - shown.length} więcej
              </div>`
            : nothing}
        </div>
      </ha-card>
    `;
  }

  static override styles = [
    sharedStyles,
    css`
      .header {
        display: flex;
        align-items: center;
        padding: 16px 16px 10px;
        font-size: 1.05rem;
        font-weight: 600;
      }
      .header .count {
        margin-left: auto;
        font-size: 0.8rem;
        font-weight: 500;
      }
      .card-content {
        padding: 0 16px 14px;
      }
      .empty {
        padding: 6px 0 8px;
      }
      .row {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 0;
        border-bottom: 1px solid var(--divider-color);
      }
      .row:last-child {
        border-bottom: none;
      }
      .name {
        flex: 1 1 auto;
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 7px;
        font-size: 0.88rem;
      }
      .name .text {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .od {
        flex: 0 0 auto;
        font-size: 0.7rem;
        font-weight: 600;
        padding: 1px 7px;
        border-radius: 8px;
        color: var(--error-color);
        background: color-mix(in srgb, var(--error-color) 15%, transparent);
      }
      .done {
        flex: 0 0 auto;
        font: inherit;
        font-size: 0.75rem;
        font-weight: 700;
        border: none;
        border-radius: 14px;
        padding: 6px 12px;
        cursor: pointer;
        background: var(--primary-color);
        color: var(--text-primary-color, #fff);
      }
      .more {
        padding-top: 10px;
        font-size: 0.8rem;
      }
    `,
  ];
}
