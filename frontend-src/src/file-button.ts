import { html, type TemplateResult } from "lit";

/**
 * A button that opens the file picker. The browser's own control is in the language of the
 * browser ("Choose file / No file chosen"), so it is hidden and the button speaks ours.
 * The file is handed over as soon as it is chosen.
 */
export function fileButton(options: {
  label: string;
  accept: string;
  disabled?: boolean;
  onFile: (file: File) => void;
}): TemplateResult {
  return html`<span class="file-btn"
    ><input
      type="file"
      hidden
      accept=${options.accept}
      @change=${(event: Event) => {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0];
        input.value = ""; // choosing the same file again must work
        if (file) options.onFile(file);
      }}
    /><button
      type="button"
      ?disabled=${options.disabled}
      @click=${(event: Event) => (event.currentTarget as HTMLElement).parentElement?.querySelector("input")?.click()}
    >
      ${options.label}
    </button></span
  >`;
}
