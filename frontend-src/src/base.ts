import { LitElement, css, html, nothing, unsafeCSS, type PropertyValues } from "lit";
import { property, state } from "lit/decorators.js";
import { Api, errorText, type Hass, type State } from "./api.ts";
import { directionOf, setLanguage, t } from "./i18n.ts";
import { segToggleStyles } from "./toggle.ts";
import { lightSkin } from "./skin.ts";

/** Shared behaviour of the pages: language, live state, role and error display. */
export class ShabbatBase extends LitElement {
  @property({ attribute: false }) hass!: Hass;
  @property({ type: Boolean }) narrow = false;
  @state() protected snapshot: State | null = null;
  @state() protected error = "";
  @state() protected ready = false;
  protected api!: Api;
  private unsubscribe: (() => void) | null = null;
  private subscribing = false;

  static baseStyles = css`
    :host {
      display: block;
      color: var(--primary-text-color);
      font-family: var(--paper-font-body1_-_font-family, Roboto, sans-serif);
    }
    ${unsafeCSS(segToggleStyles)}
    label.lang {
      display: inline-flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      margin-inline-start: auto;
      max-width: 100%;
      min-width: 0;
    }
    label.lang select {
      max-width: 100%;
      min-width: 0;
      text-overflow: ellipsis;
    }
    button.menu {
      font-size: 1.3em;
      padding: 2px 10px;
      margin-inline-end: 8px;
    }
    .error {
      background: var(--error-color, #d93025);
      color: #fff;
      padding: 8px 12px;
      border-radius: 6px;
      margin: 8px 0;
    }
    button {
      font: inherit;
      padding: 6px 12px;
      border-radius: 6px;
      border: 1px solid var(--divider-color, #ccc);
      background: var(--card-background-color, #fff);
      color: var(--primary-text-color);
      cursor: pointer;
    }
    button.primary {
      background: var(--primary-color, #03a9f4);
      color: var(--text-primary-color, #fff);
      border-color: transparent;
    }
    button.danger {
      color: var(--error-color, #d93025);
    }
    button:disabled {
      opacity: 0.5;
      cursor: default;
    }
    input,
    select,
    textarea {
      font: inherit;
      padding: 5px 8px;
      border-radius: 6px;
      border: 1px solid var(--divider-color, #ccc);
      background: var(--card-background-color, #fff);
      color: var(--primary-text-color);
    }
    .time {
      display: inline-flex;
      align-items: center;
      gap: 2px;
    }
    /* a finger is about 44px: every control is at least that tall on a touch screen */
    @media (pointer: coarse) {
      button,
      input,
      select,
      textarea {
        min-height: 44px;
      }
      button {
        min-width: 44px;
      }
    }
    .card {
      background: var(--card-background-color, #fff);
      border-radius: var(--ha-card-border-radius, 12px);
      box-shadow: var(--ha-card-box-shadow, 0 1px 3px rgba(0, 0, 0, 0.2));
      padding: 12px;
    }
    .muted {
      color: var(--secondary-text-color);
    }
    .badge {
      display: inline-block;
      padding: 1px 8px;
      border-radius: 10px;
      font-size: 0.8em;
      background: var(--secondary-background-color, #eee);
    }
    details.more {
      position: relative;
    }
    details.more > summary {
      list-style: none;
      cursor: pointer;
      width: 36px;
      height: 36px;
      display: grid;
      place-items: center;
      border-radius: 50%;
      font-size: 1.3em;
      line-height: 1;
      color: var(--secondary-text-color);
      user-select: none;
    }
    details.more > summary::-webkit-details-marker {
      display: none;
    }
    details.more > summary:hover,
    details.more[open] > summary {
      background: var(--secondary-background-color, #f4f5f7);
    }
    .more-pop {
      position: absolute;
      inset-inline-end: 0;
      top: 40px;
      z-index: 10;
      min-width: 250px;
      max-width: 85vw;
      display: flex;
      flex-direction: column;
      gap: 14px;
      padding: 14px;
      background: var(--card-background-color, #fff);
      border: 1px solid var(--divider-color, #e4e4e7);
      border-radius: 14px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
    }
    ${lightSkin(":host")}
  
  `;

  protected get language(): string {
    return this.hass?.locale?.language ?? this.hass?.language ?? "en";
  }

  /** The language of this person on these pages: their choice here, else their Home Assistant profile. */
  protected get uiLanguage(): string {
    return this.snapshot?.ui_language || this.language;
  }

  protected get zone(): string {
    return this.snapshot?.time_zone ?? this.hass?.config?.time_zone ?? "UTC";
  }

  protected can(minimum: "viewer" | "member" | "admin"): boolean {
    const rank = { none: 0, viewer: 1, member: 2, admin: 3 };
    return rank[this.snapshot?.role ?? "none"] >= rank[minimum];
  }

  protected async run(action: () => Promise<unknown>): Promise<boolean> {
    try {
      await action();
      this.error = "";
      return true;
    } catch (err) {
      this.error = errorText(err);
      return false;
    }
  }

  protected willUpdate(changed: PropertyValues): void {
    if (changed.has("hass") && this.hass && !this.api) {
      this.api = new Api(this.hass);
      void this.start();
    }
  }

  private appliedLanguage = "";

  /** The language of the person: their choice here, else their Home Assistant profile. */
  private async applyLanguage(snapshot: State | null): Promise<void> {
    const wanted = snapshot?.ui_language || this.language;
    if (wanted === this.appliedLanguage) return;
    this.appliedLanguage = wanted;
    await setLanguage(wanted);
    this.dir = directionOf(wanted);
    this.requestUpdate();
  }

  private async start(): Promise<void> {
    this.appliedLanguage = this.language;
    await setLanguage(this.language);
    this.dir = directionOf(this.language);
    this.ready = true;
    await this.connect();
  }

  private async connect(): Promise<void> {
    if (this.subscribing || this.unsubscribe) return;
    this.subscribing = true;
    try {
      this.unsubscribe = await this.api.subscribe((event) => {
        if (event?.reauth) {
          // our role changed: start again with the new permissions
          this.unsubscribe?.();
          this.unsubscribe = null;
          void this.connect();
          return;
        }
        this.snapshot = event;
        void this.applyLanguage(event);
      });
    } catch (err) {
      this.error = errorText(err);
    } finally {
      this.subscribing = false;
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.unsubscribe?.();
    this.unsubscribe = null;
  }

  connectedCallback(): void {
    super.connectedCallback();
    if (this.api) void this.connect();
  }

  /** Everyone chooses their own language for these pages and for their notifications. */
  protected renderLanguagePicker() {
    const snap = this.snapshot;
    if (!snap || snap.role === "none") return nothing;
    const name = (code: string): string => {
      try {
        return new Intl.DisplayNames([code], { type: "language" }).of(code) ?? code;
      } catch {
        return code;
      }
    };
    const current = snap.ui_language ?? "auto";
    return html`<label class="lang">
      <span class="muted">${t("page.language")}</span>
      <select
        .value=${current}
        @change=${(e: Event) =>
          this.run(() =>
            this.api.call("me/set_language", { language: (e.target as HTMLSelectElement).value }),
          )}
      >
        <option value="auto" ?selected=${current === "auto"}>${t("lang.auto")}</option>
        ${snap.available_languages.map(
          (code) => html`<option value=${code} ?selected=${current === code}>${name(code)}</option>`,
        )}
      </select>
    </label>`;
  }

  /** On a phone the sidebar is closed; a panel has to offer the button that opens it. */
  protected renderMenuButton() {
    if (!this.narrow) return nothing;
    return html`<button
      class="menu"
      aria-label=${t("page.menu")}
      @click=${() =>
        this.dispatchEvent(new CustomEvent("hass-toggle-menu", { bubbles: true, composed: true }))}
    >
      ☰
    </button>`;
  }

  protected noAccess(): string {
    return t("page.no_access");
  }
}
