import { safeDefine } from "./define.ts";
import { css, html, nothing } from "lit";
import { state } from "lit/decorators.js";
import { ShabbatBase } from "./base.ts";
import { t } from "./i18n.ts";
import { parseEdit } from "./edit-link.ts";
import "./tab-clocks.ts";
import "./tab-devices.ts";
import "./tab-misc.ts";
import "./tab-zones.ts";

type Tab = "clocks" | "zones" | "display" | "phones" | "devices" | "away" | "checklist" | "users" | "general" | "diagnostics";

/** Nine tabs would be a row nobody reads: they sit in three groups, three at most under each. */
const GROUPS: { id: "home" | "shabbat" | "advanced"; tabs: Tab[] }[] = [
  { id: "home", tabs: ["clocks", "phones"] },
  { id: "shabbat", tabs: ["away", "checklist", "display"] },
  { id: "advanced", tabs: ["users", "general", "diagnostics"] },
];

/** The settings page: all configuration, for administrators only. */
export class ShabbatClockSettings extends ShabbatBase {
  @state() private tab: Tab = "clocks";
  @state() private selectKind: "zone" | "device" | "" = "";
  @state() private selectId = "";

  connectedCallback(): void {
    super.connectedCallback();
    const wanted = parseEdit(location.search);
    if (wanted) {
      this.tab = "clocks";
      this.selectKind = wanted.kind === "device" ? "device" : "zone";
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
      /* all nine tabs are always on screen, grouped under small captions: nothing changes when one is chosen */
      nav.tabs {
        display: flex;
        flex-wrap: wrap;
        gap: 12px 0;
        border-bottom: 1px solid var(--sc-line);
      }
      .grp {
        display: flex;
        flex-direction: column;
        gap: 2px;
        padding-inline: 14px;
      }
      .grp:first-child {
        padding-inline-start: 0;
      }
      .grp + .grp {
        border-inline-start: 1px solid var(--sc-line);
      }
      .cap {
        font-size: 0.72em;
        letter-spacing: 0.04em;
        color: var(--secondary-text-color);
        padding-inline: 10px;
      }
      .items {
        display: flex;
        flex-wrap: wrap;
      }
      :host .items button {
        border: 0;
        border-bottom: 3px solid transparent;
        border-radius: 8px 8px 0 0;
        background: transparent;
        padding: 8px 10px;
        color: var(--secondary-text-color);
      }
      :host .items button:hover {
        color: var(--primary-text-color);
        background: var(--sc-soft);
      }
      :host .items button.active {
        color: var(--sc-accent);
        font-weight: 600;
        border-bottom-color: var(--sc-accent);
      }
      /* on a phone the tabs are one row that scrolls sideways, not three rows that eat the screen */
      @media (max-width: 640px) {
        nav.tabs {
          flex-wrap: nowrap;
          gap: 0;
          overflow-x: auto;
          scrollbar-width: none;
        }
        .grp {
          flex: none;
          padding-inline: 6px;
        }
        .cap {
          display: none;
        }
        .items {
          flex-wrap: nowrap;
        }
        :host .items button {
          white-space: nowrap;
        }
      }
    `,
  ];

  protected updated(changed: Map<string, unknown>): void {
    super.updated?.(changed as never);
    if (changed.has("tab")) {
      // keep the chosen tab in view when the row scrolls sideways
      this.renderRoot.querySelector<HTMLElement>("nav.tabs button.active")?.scrollIntoView({ inline: "center", block: "nearest" });
    }
  }

  private body() {
    const props = { api: this.api, snapshot: this.snapshot!, hass: this.hass };
    switch (this.tab) {
      case "clocks":
        return html`<shabbat-tab-clocks .selectKind=${this.selectKind} .selectId=${this.selectId} .api=${props.api} .snapshot=${props.snapshot} .hass=${props.hass}></shabbat-tab-clocks>`;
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
      <nav class="tabs" role="tablist">
        ${GROUPS.map(
          (g) => html`<div class="grp">
            <div class="cap">${labels[g.id]}</div>
            <div class="items">
              ${g.tabs.map(
                (tab) => html`<button role="tab" aria-selected=${this.tab === tab}
                  class=${this.tab === tab ? "active" : ""} @click=${() => (this.tab = tab)}>${t(`tab.${tab}`)}</button>`,
              )}
            </div>
          </div>`,
        )}
      </nav>
      ${this.body()}
    </div>`;
  }
}

safeDefine("shabbat-clock-settings", ShabbatClockSettings);
