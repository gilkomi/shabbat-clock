import { LitElement, css, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { safeDefine } from "./define.ts";
import type { HelpTopic } from "./help-topics.ts";
import { t } from "./i18n.ts";

/**
 * A small "?" that explains a setting: it opens on hover or keyboard focus, and a click or tap
 * keeps it open until the next click, a tap outside it, or Esc.
 */
export class HelpIcon extends LitElement {
  @property() topic: HelpTopic | "" = "";
  @state() private open = false;
  @state() private pinned = false;
  @state() private left = 0;
  @state() private top = 0;

  static styles = css`
    :host {
      display: inline-block;
      vertical-align: middle;
      margin-inline-start: 4px;
    }
    button {
      all: unset;
      box-sizing: border-box;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      border: 1px solid var(--secondary-text-color, #777);
      color: var(--secondary-text-color, #777);
      font: 600 12px/16px system-ui, sans-serif;
      text-align: center;
      cursor: help;
    }
    button:hover,
    button:focus-visible,
    button[aria-expanded="true"] {
      color: var(--primary-color, #03a9f4);
      border-color: var(--primary-color, #03a9f4);
    }
    button:focus-visible {
      outline: 2px solid var(--primary-color, #03a9f4);
      outline-offset: 2px;
    }
    .bubble {
      position: fixed;
      z-index: 50;
      width: min(280px, calc(100vw - 16px));
      box-sizing: border-box;
      padding: 10px 12px;
      border-radius: 10px;
      background: var(--card-background-color, #fff);
      color: var(--primary-text-color, #222);
      border: 1px solid var(--divider-color, #ccc);
      box-shadow: 0 6px 24px rgba(0, 0, 0, 0.18);
      font: 400 0.9rem/1.4 system-ui, sans-serif;
      text-align: start;
      white-space: normal;
    }
  `;

  private readonly onDocument = (event: Event) => {
    if (this.pinned && !event.composedPath().includes(this)) this.close();
  };

  connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener("click", this.onDocument, true);
  }

  disconnectedCallback(): void {
    document.removeEventListener("click", this.onDocument, true);
    super.disconnectedCallback();
  }

  private show(): void {
    const button = this.renderRoot.querySelector("button");
    if (button) {
      const rect = button.getBoundingClientRect();
      const width = Math.min(280, window.innerWidth - 16);
      this.left = Math.max(8, Math.min(rect.left + rect.width / 2 - width / 2, window.innerWidth - width - 8));
      this.top = rect.bottom + 6;
    }
    this.open = true;
  }

  private close(): void {
    this.open = false;
    this.pinned = false;
  }

  protected render() {
    if (!this.topic) return nothing;
    const text = t(`help.${this.topic}`);
    return html`<button type="button" aria-label=${t("help.label")} aria-expanded=${this.open}
        @mouseenter=${() => this.show()}
        @mouseleave=${() => !this.pinned && (this.open = false)}
        @focus=${() => this.show()}
        @blur=${() => this.close()}
        @keydown=${(e: KeyboardEvent) => e.key === "Escape" && this.close()}
        @click=${(e: Event) => {
          e.preventDefault();
          e.stopPropagation();
          this.pinned = !this.pinned;
          if (this.pinned) this.show();
          else this.open = false;
        }}>?</button>
      ${this.open
        ? html`<div class="bubble" role="tooltip" style="left:${this.left}px;top:${this.top}px">${text}</div>`
        : nothing}`;
  }
}
safeDefine("shabbatx-help", HelpIcon);
