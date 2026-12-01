import { LitElement, css, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { safeDefine } from "./define.ts";
import { t } from "./i18n.ts";
import { filterOptions, type Option } from "./option-filter.ts";

const MAX_SHOWN = 60;

/**
 * A list of chosen items with "Add" and a search box over all the options.
 * `value` holds the ids; `options` is everything that can be chosen.
 * Fires `value-changed` with `detail.value` (the new list of ids).
 */
export class EntityList extends LitElement {
  @property({ attribute: false }) options: Option[] = [];
  @property({ attribute: false }) value: string[] = [];
  @property({ type: Boolean }) disabled = false;
  @state() private adding = false;
  @state() private query = "";

  static styles = css`
    :host {
      display: block;
    }
    ul {
      list-style: none;
      margin: 0 0 8px;
      padding: 0;
    }
    li.chosen {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 8px;
      border-bottom: 1px solid var(--divider-color, #ddd);
    }
    li.chosen .text {
      flex: 1;
      min-width: 0;
    }
    .sub {
      display: block;
      font-size: 0.8em;
      color: var(--secondary-text-color);
      overflow-wrap: anywhere;
    }
    .missing {
      color: var(--error-color, #d93025);
    }
    .empty {
      color: var(--secondary-text-color);
      padding: 6px 8px;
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
    button.remove {
      color: var(--error-color, #d93025);
      padding: 2px 8px;
    }
    .picker {
      border: 1px solid var(--divider-color, #ccc);
      border-radius: 8px;
      padding: 8px;
      margin-top: 4px;
    }
    input {
      font: inherit;
      width: 100%;
      box-sizing: border-box;
      padding: 6px 8px;
      border-radius: 6px;
      border: 1px solid var(--divider-color, #ccc);
      background: var(--card-background-color, #fff);
      color: var(--primary-text-color);
    }
    ul.results {
      max-height: 260px;
      overflow-y: auto;
      margin-top: 6px;
    }
    ul.results li {
      padding: 6px 8px;
      cursor: pointer;
      border-radius: 6px;
    }
    ul.results li:hover,
    ul.results li:focus {
      background: var(--secondary-background-color, #eee);
      outline: none;
    }
    .count {
      font-size: 0.85em;
      color: var(--secondary-text-color);
      margin-top: 4px;
    }
  `;

  private fire(value: string[]): void {
    this.dispatchEvent(new CustomEvent("value-changed", { detail: { value } }));
  }

  private add(id: string): void {
    this.fire([...this.value, id]);
    this.adding = false;
    this.query = "";
  }

  private removeItem(id: string): void {
    this.fire(this.value.filter((item) => item !== id));
  }

  private open(): void {
    this.adding = true;
    this.updateComplete.then(() => this.renderRoot.querySelector("input")?.focus());
  }

  private onKey(event: KeyboardEvent, matches: Option[]): void {
    if (event.key === "Escape") {
      this.adding = false;
      this.query = "";
    } else if (event.key === "Enter" && matches.length === 1) {
      event.preventDefault();
      this.add(matches[0].id);
    }
  }

  protected render() {
    const known = new Map(this.options.map((option) => [option.id, option]));
    const matches = this.adding ? filterOptions(this.options, this.query, this.value) : [];
    return html`
      ${this.value.length === 0
        ? html`<div class="empty">${t("list.empty")}</div>`
        : html`<ul>
            ${this.value.map((id) => {
              const option = known.get(id);
              return html`<li class="chosen">
                <span class="text">
                  ${option
                    ? html`${option.name}<span class="sub">${option.sub ?? ""}</span>`
                    : html`<span class="missing">${t("list.missing")}</span
                        ><span class="sub">${id}</span>`}
                </span>
                <button
                  class="remove"
                  ?disabled=${this.disabled}
                  title=${t("list.remove")}
                  aria-label=${t("list.remove")}
                  @click=${() => this.removeItem(id)}
                >
                  ✕
                </button>
              </li>`;
            })}
          </ul>`}
      ${this.adding
        ? html`<div class="picker">
            <input
              type="search"
              .value=${this.query}
              placeholder=${t("list.search")}
              aria-label=${t("list.search")}
              @input=${(e: Event) => (this.query = (e.target as HTMLInputElement).value)}
              @keydown=${(e: KeyboardEvent) => this.onKey(e, matches)}
            />
            <ul class="results" role="listbox">
              ${matches.slice(0, MAX_SHOWN).map(
                (option) => html`<li
                  role="option"
                  tabindex="0"
                  @click=${() => this.add(option.id)}
                  @keydown=${(e: KeyboardEvent) => e.key === "Enter" && this.add(option.id)}
                >
                  ${option.name}<span class="sub">${option.sub ?? ""}</span>
                </li>`,
              )}
            </ul>
            ${matches.length === 0
              ? html`<div class="empty">${t("list.none_found")}</div>`
              : matches.length > MAX_SHOWN
                ? html`<div class="count">${t("list.more", { count: matches.length - MAX_SHOWN })}</div>`
                : nothing}
            <button @click=${() => ((this.adding = false), (this.query = ""))}>
              ${t("settings.close")}
            </button>
          </div>`
        : html`<button ?disabled=${this.disabled} @click=${() => this.open()}>＋ ${t("list.add")}</button>`}
    `;
  }
}

safeDefine("shabbatx-entity-list", EntityList);
