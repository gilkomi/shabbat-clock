import { safeDefine } from "./define.ts";
import { css, html, nothing } from "lit";
import { state } from "lit/decorators.js";
import { ShabbatBase } from "./base.ts";
import { t } from "./i18n.ts";
import { parseEdit } from "./edit-link.ts";
import "./tab-devices.ts";
import "./tab-misc.ts";
import "./tab-zones.ts";

const TABS = ["zones", "display", "phones", "devices", "away", "checklist", "users", "general", "diagnostics"] as const;
type Tab = (typeof TABS)[number];

/** The settings page: all configuration, for administrators only. */
export class ShabbatClockSettings extends ShabbatBase {
  @state() private tab: Tab = "zones";
  @state() private selectId = "";

  connectedCallback(): void {
    super.connectedCallback();
    const wanted = parseEdit(location.search);
    if (wanted) {
      this.tab = wanted.kind === "device" ? "devices" : "zones";
      this.selectId = wanted.id;
    }
  }

  static styles = [
    ShabbatBase.baseStyles,
    css`
      .page {
        padding: 12px;
        max-width: 1400px;
        margin: 0 auto;
      }
      h1 {
        font-size: 1.3em;
        margin: 0 0 8px;
      }
      nav {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        margin-bottom: 12px;
        border-bottom: 1px solid var(--divider-color, #ddd);
      }
      nav button {
        border: none;
        border-radius: 6px 6px 0 0;
        background: none;
        border-bottom: 3px solid transparent;
      }
      nav button.active {
        border-bottom-color: var(--primary-color, #03a9f4);
        font-weight: 600;
      }
    `,
  ];

  private body() {
    const props = { api: this.api, snapshot: this.snapshot!, hass: this.hass };
    switch (this.tab) {
      case "zones":
        return html`<shabbat-tab-zones .selectId=${this.selectId} .api=${props.api} .snapshot=${props.snapshot} .hass=${props.hass}></shabbat-tab-zones>`;
      case "display":
        return html`<shabbat-tab-display .api=${props.api} .snapshot=${props.snapshot} .hass=${props.hass}></shabbat-tab-display>`;
      case "phones":
        return html`<shabbat-tab-phones .api=${props.api} .snapshot=${props.snapshot} .hass=${props.hass}></shabbat-tab-phones>`;
      case "devices":
        return html`<shabbat-tab-devices .selectId=${this.selectId} .api=${props.api} .snapshot=${props.snapshot} .hass=${props.hass}></shabbat-tab-devices>`;
      case "away":
        return html`<shabbat-tab-away .api=${props.api} .snapshot=${props.snapshot} .hass=${props.hass}></shabbat-tab-away>`;
      case "checklist":
        return html`<shabbat-tab-checklist .api=${props.api} .snapshot=${props.snapshot} .hass=${props.hass}></shabbat-tab-checklist>`;
      case "users":
        return html`<shabbat-tab-users .api=${props.api} .snapshot=${props.snapshot} .hass=${props.hass}></shabbat-tab-users>`;
      case "general":
        return html`<shabbat-tab-general .api=${props.api} .snapshot=${props.snapshot} .hass=${props.hass}></shabbat-tab-general>`;
      case "diagnostics":
        return html`<shabbat-tab-diagnostics .api=${props.api} .snapshot=${props.snapshot} .hass=${props.hass}></shabbat-tab-diagnostics>`;
    }
  }

  protected render() {
    if (!this.ready) return nothing;
    if (!this.snapshot) return this.error ? html`<div class="error">${this.error}</div>` : nothing;
    if (!this.can("admin")) return html`<div class="page">${this.noAccess()}</div>`;
    return html`<div class="page">
      <h1>${this.renderMenuButton()}⚙️ ${t("settings.title")}</h1>
      <div>${this.renderLanguagePicker()}</div>
      ${this.snapshot.status.dry_run ? html`<div class="badge">${t("view.dry_run")}</div>` : nothing}
      <nav role="tablist">
        ${TABS.map((tab) => html`<button role="tab" aria-selected=${this.tab === tab}
          class=${this.tab === tab ? "active" : ""} @click=${() => (this.tab = tab)}>${t(`tab.${tab}`)}</button>`)}
      </nav>
      ${this.body()}
    </div>`;
  }
}

safeDefine("shabbat-clock-settings", ShabbatClockSettings);
