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
      h2,
      h3 {
        font-size: 1em;
        font-weight: 600;
        margin: 16px 0 6px;
      }
      label.field {
        font-size: 0.9em;
        color: var(--secondary-text-color);
      }
      label.field input,
      label.field select {
        color: var(--primary-text-color);
        font-size: 1.05em;
      }
      ul.pick li {
        padding: 9px 12px;
        border-radius: 10px;
      }
      ul.pick li:hover:not(.selected) {
        background: var(--sc-soft);
      }
      .warn,
      .notice {
        color: var(--primary-text-color);
        border-radius: 12px;
        padding: 8px 12px;
      }
      .warn {
        border-inline-start: 4px solid var(--warning-color, #f4b400);
        background: color-mix(in srgb, var(--warning-color, #f4b400) 14%, transparent);
      }
      .notice {
        border-inline-start: 4px solid var(--success-color, #43a047);
        background: color-mix(in srgb, var(--success-color, #43a047) 14%, transparent);
      }
      /* the windows of a device: the list takes the room beside the ring, fields stay side by side */
      .wins {
        flex: 1 1 360px;
        min-width: 0;
      }
      .wins label.field {
        flex: 0 1 120px;
      }
      /* the rarely needed part of a form is folded away */
      details.adv {
        border: 1px solid var(--sc-line);
        border-radius: 12px;
        padding: 0 14px;
        margin: 12px 0;
      }
      details.adv > summary {
        cursor: pointer;
        padding: 10px 0;
        font-weight: 600;
        list-style: none;
      }
      details.adv > summary::-webkit-details-marker {
        display: none;
      }
      details.adv > summary::before {
        content: "▸ ";
        color: var(--secondary-text-color);
      }
      details.adv[open] > summary::before {
        content: "▾ ";
      }
      details.adv[open] {
        padding-bottom: 12px;
      }
      /* settings written as a list: the words on one side, the control on the other */
      .fields {
        display: grid;
        gap: 4px;
        max-width: 620px;
      }
      .fields label.field {
        flex-direction: row;
        justify-content: space-between;
        align-items: center;
        gap: 16px;
        padding: 8px 0;
        border-bottom: 1px solid var(--sc-line);
        font-size: 1em;
        color: var(--primary-text-color);
        flex: none;
      }
      .fields .tog {
        flex-direction: row;
        justify-content: space-between;
        align-items: center;
        padding: 8px 0;
        gap: 16px;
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
        overflow-wrap: break-word;
      }
      /* the clock editor: a full-screen sheet on a phone, beside the list on a wide screen */
      .sheet-bar {
        display: none;
      }
      @media (max-width: 899px) {
        .sheet {
          position: fixed;
          inset: 0;
          z-index: 20;
          overflow-y: auto;
          box-sizing: border-box;
          padding: 8px 12px 24px;
          background: var(--primary-background-color, #fafafa);
        }
        .sheet-bar {
          display: flex;
          position: sticky;
          top: 0;
          z-index: 1;
          padding: 8px 0;
          background: var(--primary-background-color, #fafafa);
        }
      }
      /* on a phone a table row becomes a small card: nothing is squeezed into a narrow column */
      @media (max-width: 640px) {
        table.cards,
        table.cards tbody,
        table.cards tr,
        table.cards td {
          display: block;
          width: 100%;
          box-sizing: border-box;
        }
        table.cards tr:has(> th) {
          display: none;
        }
        table.cards tr {
          padding: 8px 0;
          border-bottom: 1px solid var(--divider-color, #ddd);
        }
        table.cards td {
          border: 0;
          padding: 4px 0;
        }
        table.cards td[data-label] {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
        }
        table.cards td[data-label]::before {
          content: attr(data-label);
          color: var(--secondary-text-color);
          flex: none;
        }
        table.cards td.name {
          font-weight: 600;
        }
        table.cards td.actions {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        table.cards.log td.name {
          font-weight: 600;
          overflow-wrap: anywhere;
        }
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
