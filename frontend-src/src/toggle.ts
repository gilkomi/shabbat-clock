import { html, type TemplateResult } from "lit";

export interface SegToggle {
  /** Shown above the two choices; leave out when the surrounding text already says it. */
  label?: string;
  value: boolean;
  onChange: (value: boolean) => void;
  trueText: string;
  falseText: string;
  disabled?: boolean;
}

/**
 * An on / off switch that shows **both** words, with the current one highlighted, so its state
 * is clear without colour or guesswork (a tick box says nothing about what "unticked" means).
 */
export function segToggle(options: SegToggle): TemplateResult {
  const { label, value, onChange, trueText, falseText, disabled } = options;
  return html`<span class="tog">
    ${label ? html`<span class="tog-label">${label}</span>` : ""}
    <span class="seg" role="radiogroup" aria-label=${label ?? trueText}>
      <button
        type="button"
        role="radio"
        aria-checked=${value}
        class=${value ? "chosen" : ""}
        ?disabled=${disabled}
        @click=${() => onChange(true)}
      >
        ${trueText}
      </button>
      <button
        type="button"
        role="radio"
        aria-checked=${!value}
        class=${!value ? "chosen" : ""}
        ?disabled=${disabled}
        @click=${() => onChange(false)}
      >
        ${falseText}
      </button>
    </span>
  </span>`;
}

/** The CSS of {@link segToggle}; included by every page that uses it. */
export const segToggleStyles = `
  .tog {
    display: inline-flex;
    flex-direction: column;
    gap: 2px;
    vertical-align: top;
  }
  .tog-label {
    font-size: 0.9em;
  }
  .seg {
    display: inline-flex;
    border: 1px solid var(--divider-color, #ccc);
    border-radius: 8px;
    overflow: hidden;
    align-self: flex-start;
  }
  .seg button {
    border: 0;
    border-radius: 0;
    padding: 5px 14px;
    white-space: nowrap;
    background: var(--card-background-color, #fff);
    color: var(--primary-text-color);
  }
  .seg button + button {
    border-inline-start: 1px solid var(--divider-color, #ccc);
  }
  .seg button.chosen {
    background: var(--primary-color, #03a9f4);
    color: var(--text-primary-color, #fff);
    font-weight: 600;
  }
  .seg button:disabled {
    opacity: 0.5;
  }
`;
