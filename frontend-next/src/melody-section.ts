import { html, nothing } from "lit";
import { state } from "lit/decorators.js";
import { safeDefine } from "./define.ts";
import "./entity-list.ts";
import "./help-icon.ts";
import { t } from "./i18n.ts";
import type { Option } from "./option-filter.ts";
import { TabBase } from "./tab-base.ts";
import { segToggle } from "./toggle.ts";

interface MusicFile {
  name: string;
  size: number;
}

type When = "before" | "at" | "after";

const whenText = (kind: "entry" | "exit", w: When): string => {
  if (kind === "entry") {
    return w === "before" ? t("melody.when_entry_before") : w === "after" ? t("melody.when_entry_after") : t("melody.when_entry_at");
  }
  return w === "before" ? t("melody.when_exit_before") : w === "after" ? t("melody.when_exit_after") : t("melody.when_exit_at");
};

export const whenOf = (offset: number): When => (offset < 0 ? "before" : offset > 0 ? "after" : "at");
export const offsetOf = (when: When, minutes: number): number =>
  when === "at" ? 0 : when === "before" ? -Math.abs(minutes) : Math.abs(minutes);

/** Melody at entry and exit: devices, timing, files. Part of the general settings tab. */
export class MelodySection extends TabBase {
  @state() private files: MusicFile[] = [];
  @state() private busy = false;

  connectedCallback(): void {
    super.connectedCallback();
    void this.loadFiles();
  }

  private async loadFiles(): Promise<void> {
    if (!this.api) return;
    await this.run(async () => {
      const result = await this.api.call<{ files: MusicFile[] }>("music_list");
      this.files = result?.files ?? [];
    });
  }

  private change(changes: Record<string, unknown>): Promise<boolean> {
    return this.run(
      () => this.api.call("set_settings", { changes, expected_revision: this.snapshot.settings!.revision }),
      t("settings.saved"),
    );
  }

  private players(): Option[] {
    return Object.entries(this.hass.states)
      .filter(([id]) => id.startsWith("media_player."))
      .map(([id, s]) => ({ id, name: String(s.attributes.friendly_name ?? id), sub: id }));
  }

  private async upload(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.busy = true;
    await this.run(async () => {
      const form = new FormData();
      form.append("file", file, file.name);
      const hass = this.hass as any;
      const response: Response = await hass.fetchWithAuth("/api/shabbat_clock/music_upload", {
        method: "POST",
        body: form,
      });
      if (!response.ok) {
        let message = String(response.status);
        try {
          message = (await response.json()).message ?? message;
        } catch {
          /* keep the status */
        }
        throw new Error(message);
      }
      await this.loadFiles();
    }, t("melody.uploaded"));
    this.busy = false;
    input.value = "";
  }

  private async deleteFile(name: string): Promise<void> {
    if (!confirm(t("melody.confirm_delete", { name }))) return;
    await this.run(async () => {
      await this.api.call("music_delete", { name });
      await this.loadFiles();
    }, t("melody.deleted"));
  }

  private test(name: string): Promise<boolean> {
    return this.run(async () => {
      const result = await this.api.call<{ failed: string[] }>("music_test", { name });
      if (result.failed.length) throw new Error(`${t("melody.failed")}: ${result.failed.join(", ")}`);
    }, t("melody.playing"));
  }

  private moment(kind: "entry" | "exit") {
    const s = this.snapshot.settings!;
    const offset = Number(s[`melody_${kind}_offset_min`] ?? 0);
    const when = whenOf(offset);
    const file = String(s[`melody_${kind}_file`] ?? "");
    const setOffset = (w: When, minutes: number) =>
      this.change({ [`melody_${kind}_offset_min`]: offsetOf(w, minutes) });
    return html`<div class="row">
      ${segToggle({
        label: (kind === "entry" ? t("melody.entry") : t("melody.exit")),
        value: Boolean(s[`melody_${kind}_enabled`]),
        onChange: (v) => this.change({ [`melody_${kind}_enabled`]: v }),
        trueText: t("toggle.yes"),
        falseText: t("toggle.no"),
      })}<shabbatx-help topic="melody_enabled"></shabbatx-help>
      <label class="field">${t("melody.when")}<shabbatx-help topic="melody_when"></shabbatx-help>
        <select @change=${(e: Event) => setOffset((e.target as HTMLSelectElement).value as When, Math.abs(offset) || 5)}>
          ${(["before", "at", "after"] as When[]).map(
            (w) => html`<option value=${w} ?selected=${when === w}>${whenText(kind, w)}</option>`,
          )}
        </select></label>
      ${when === "at"
        ? nothing
        : html`<label class="field">${t("melody.minutes")}
            <input type="number" min="1" max="180" step="1" style="width:90px" .value=${String(Math.abs(offset))}
              @change=${(e: Event) => setOffset(when, Number((e.target as HTMLInputElement).value))} /></label>`}
      <label class="field">${t("melody.file")}<shabbatx-help topic="melody_file"></shabbatx-help>
        <select @change=${(e: Event) => this.change({ [`melody_${kind}_file`]: (e.target as HTMLSelectElement).value })}>
          <option value="" ?selected=${file === ""}>${t("melody.default")}</option>
          ${this.files.map((f) => html`<option value=${f.name} ?selected=${file === f.name}>${f.name}</option>`)}
        </select></label>
      <button @click=${() => this.test(file)}>▶ ${t("melody.try")}</button>
    </div>`;
  }

  protected render() {
    const s = this.snapshot.settings!;
    return html`<h3>${t("melody.title")}</h3>
      <p class="muted">${t("melody.help")}</p>
      ${this.feedback()}
      <label class="field">${t("melody.devices")}<shabbatx-help topic="melody_devices"></shabbatx-help></label>
      <shabbatx-entity-list
        .options=${this.players()}
        .value=${(s.melody_players as string[] | undefined) ?? []}
        @value-changed=${(e: CustomEvent) => this.change({ melody_players: e.detail.value })}
      ></shabbatx-entity-list>
      <div class="row">
        <label class="field">${t("melody.volume")}<shabbatx-help topic="melody_volume"></shabbatx-help>
          <input type="number" min="0" max="100" step="5" style="width:90px" .value=${String(s.melody_volume ?? 0)}
            @change=${(e: Event) => this.change({ melody_volume: Number((e.target as HTMLInputElement).value) })} /></label>
        <span class="muted">${t("melody.volume_help")}</span>
      </div>
      ${this.moment("entry")} ${this.moment("exit")}
      <h3>${t("melody.library")}</h3>
      <ul class="pick">
        <li>${t("melody.default")} <button @click=${() => this.test("")}>▶</button></li>
        ${this.files.map(
          (f) => html`<li>${f.name} <span class="muted">${Math.max(1, Math.round(f.size / 1024))} KB</span>
            <button @click=${() => this.test(f.name)}>▶</button>
            <button class="danger" @click=${() => this.deleteFile(f.name)}>✕</button></li>`,
        )}
      </ul>
      <label class="field">${t("melody.upload")}
        <input type="file" accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac" ?disabled=${this.busy}
          @change=${(e: Event) => this.upload(e)} /></label>
      <p class="muted">${t("melody.upload_help")}</p>`;
  }
}
safeDefine("shabbatx-melody-section", MelodySection);
