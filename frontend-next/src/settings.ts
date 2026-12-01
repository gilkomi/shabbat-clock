import { safeDefine } from "./define.ts";
import { css, html, nothing } from "lit";
import { state } from "lit/decorators.js";
import { ShabbatBase } from "./base.ts";
import { t } from "./i18n.ts";
import { parseEdit } from "./edit-link.ts";
import "./tab-devices.ts";
import "./tab-misc.ts";
import "./tab-zones.ts";

type Tab = "zones" | "display" | "phones" | "devices" | "away" | "checklist" | "users" | "general" | "diagnostics";

/** Nine tabs would be a row nobody reads: they sit in three groups, three at most under each. */
const GROUPS: { id: "home" | "shabbat" | "advanced"; tabs: Tab[] }[] = [
  { id: "home", tabs: ["zones", "devices", "phones"] },
  { id: "shabbat", tabs: ["away", "checklist", "display"] },
  { id: "advanced", tabs: ["users", "general", "diagnostics"] },
];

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
        padding: 12px 16px 32px;
        max-width: 1200px;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .bar {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .bar h1 {
        font-size: 1.25em;
        font-weight: 600;
        margin: 0;
        flex: 1;
      }
      .dry {
        font-size: 0.85em;
        padding: 6px 12px;
        border-radius: 10px;
        border-inline-start: 4px solid var(--warning-color, #f4b400);
        background: color-mix(in srgb, var(--warning-color, #f4b400) 14%, transparent);
      }
      .groups {
        display: flex;
        flex-wrap: wrap;
        gap: 10px 16px;
        align-items: center;
      }
      .groups .seg button {
        padding: 6px 18px;
      }
      .subtabs {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
      }
      :host .subtabs button {
        border: 0;
        color: var(--secondary-text-color);
      }
      :host .subtabs button.active {
        background: var(--sc-soft);
        color: var(--primary-text-color);
        font-weight: 600;
      }
    `,
  ];

  private body() {
    const props = { api: this.api, snapshot: this.snapshot!, hass: this.hass };
    switch (this.tab) {
      case "zones":
        return html`<shabbatx-tab-zones .selectId=${this.selectId} .api=${props.api} .snapshot=${props.snapshot} .hass=${props.hass}></shabbatx-tab-zones>`;
      case "display":
        return html`<shabbatx-tab-display .api=${props.api} .snapshot=${props.snapshot} .hass=${props.hass}></shabbatx-tab-display>`;
      case "phones":
        return html`<shabbatx-tab-phones .api=${props.api} .snapshot=${props.snapshot} .hass=${props.hass}></shabbatx-tab-phones>`;
      case "devices":
        return html`<shabbatx-tab-devices .selectId=${this.selectId} .api=${props.api} .snapshot=${props.snapshot} .hass=${props.hass}></shabbatx-tab-devices>`;
      case "away":
        return html`<shabbatx-tab-away .api=${props.api} .snapshot=${props.snapshot} .hass=${props.hass}></shabbatx-tab-away>`;
      case "checklist":
        return html`<shabbatx-tab-checklist .api=${props.api} .snapshot=${props.snapshot} .hass=${props.hass}></shabbatx-tab-checklist>`;
      case "users":
        return html`<shabbatx-tab-users .api=${props.api} .snapshot=${props.snapshot} .hass=${props.hass}></shabbatx-tab-users>`;
      case "general":
        return html`<shabbatx-tab-general .api=${props.api} .snapshot=${props.snapshot} .hass=${props.hass}></shabbatx-tab-general>`;
      case "diagnostics":
        return html`<shabbatx-tab-diagnostics .api=${props.api} .snapshot=${props.snapshot} .hass=${props.hass}></shabbatx-tab-diagnostics>`;
    }
  }

  protected render() {
    if (!this.ready) return nothing;
    if (!this.snapshot) return this.error ? html`<div class="error">${this.error}</div>` : nothing;
    if (!this.can("admin")) return html`<div class="page">${this.noAccess()}</div>`;
    const group = GROUPS.find((g) => g.tabs.includes(this.tab)) ?? GROUPS[0];
    const labels = {
      home: t("settings.group.home"),
      shabbat: t("settings.group.shabbat"),
      advanced: t("settings.group.advanced"),
    };
    return html`<div class="page">
      <div class="bar">
        ${this.renderMenuButton()}
        <h1>${t("settings.title")}</h1>
        <details class="more">
          <summary aria-label=${t("ui.more")} title=${t("ui.more")}>⋯</summary>
          <div class="more-pop">${this.renderLanguagePicker()}</div>
        </details>
      </div>
      ${this.snapshot.status.dry_run ? html`<div class="dry">${t("view.dry_run")}</div>` : nothing}
      <div class="groups">
        <span class="seg" role="tablist">
          ${GROUPS.map(
            (g) => html`<button role="tab" aria-selected=${g.id === group.id}
              class=${g.id === group.id ? "chosen" : ""}
              @click=${() => (this.tab = g.tabs[0])}>${labels[g.id]}</button>`,
          )}
        </span>
        <span class="subtabs" role="tablist">
          ${group.tabs.map(
            (tab) => html`<button role="tab" aria-selected=${this.tab === tab}
              class=${this.tab === tab ? "active" : ""} @click=${() => (this.tab = tab)}>${t(`tab.${tab}`)}</button>`,
          )}
        </span>
      </div>
      ${this.body()}
    </div>`;
  }
}

safeDefine("shabbatx-clock-settings", ShabbatClockSettings);
