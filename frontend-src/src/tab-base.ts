import { LitElement, css, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { Api, errorText, type Hass, type State } from "./api.ts";
import { ShabbatBase } from "./base.ts";

/** One tab of the settings page: gets the API and the live snapshot from the page. */
export class TabBase extends LitElement {
  @property({ attribute: false }) api!: Api;
  @property({ attribute: false }) snapshot!: State;
  @property({ attribute: false }) hass!: Hass;
  @state() protected error = "";
  @state() protected notice = "";

  static styles = [
    ShabbatBase.baseStyles,
    css`
      .row {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        align-items: center;
        margin: 6px 0;
      }
      label.field {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 140px;
      }
      label.inline {
        display: inline-flex;
        gap: 6px;
        align-items: center;
      }
      h2,
      h3 {
        margin: 8px 0;
      }
      table {
        width: 100%;
        border-collapse: collapse;
      }
      th,
      td {
        text-align: start;
        padding: 4px 8px;
        border-bottom: 1px solid var(--divider-color, #ddd);
      }
      .two {
        display: grid;
        gap: 12px;
        grid-template-columns: 1fr;
      }
      @media (min-width: 900px) {
        .two {
          grid-template-columns: 240px 1fr;
        }
      }
      ul.pick {
        list-style: none;
        padding: 0;
        margin: 0;
      }
      ul.pick li {
        padding: 6px 8px;
        border-radius: 6px;
        cursor: pointer;
      }
      ul.pick li.selected {
        background: var(--primary-color, #03a9f4);
        color: var(--text-primary-color, #fff);
      }
      .notice {
        background: var(--success-color, #43a047);
        color: #fff;
        padding: 6px 10px;
        border-radius: 6px;
        margin: 6px 0;
      }
      .warn {
        background: var(--warning-color, #f4b400);
        color: #000;
        padding: 6px 10px;
        border-radius: 6px;
        margin: 6px 0;
      }
      shabbat-dial {
        max-width: 360px;
      }
      /* nothing may push the page wider than a phone, whatever the translation length */
      :host {
        min-width: 0;
        max-width: 100%;
      }
      .card,
      .two > * {
        min-width: 0;
        max-width: 100%;
        box-sizing: border-box;
      }
      .card {
        overflow-x: auto;
      }
      input,
      select,
      textarea {
        max-width: 100%;
        box-sizing: border-box;
      }
      td,
      th {
        overflow-wrap: anywhere;
      }
      label.field {
        min-width: 0;
        flex: 1 1 140px;
      }
      span.field {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
    `,
  ];

  protected async run(action: () => Promise<unknown>, notice = ""): Promise<boolean> {
    try {
      await action();
      this.error = "";
      this.notice = notice;
      return true;
    } catch (err) {
      this.error = errorText(err);
      this.notice = "";
      return false;
    }
  }

  protected feedback() {
    return html`${this.error ? html`<div class="error">${this.error}</div>` : nothing}
    ${this.notice ? html`<div class="notice">${this.notice}</div>` : nothing}`;
  }
}
