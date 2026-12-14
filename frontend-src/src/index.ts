// Entry point of the bundle. Loaded once per page by Home Assistant; it defines:
//   shabbat-clock-view-panel      the view page (sidebar panel)
//   shabbat-clock-settings-panel  the settings page (sidebar panel, administrators only)
//   shabbat-clock-view-card       the view page as a wide card for a dashboard view
import { css } from "lit";
import { safeDefine } from "./define.ts";
import { ShabbatClockSettings } from "./settings.ts";
import { ShabbatClockView } from "./view.ts";

// A sidebar panel must NOT scroll by itself: Home Assistant's own container scrolls the page,
// and a panel with its own overflow can trap the touch and leave nothing scrollable on a phone.
const panelStyles = css`
  :host {
    display: block;
    box-sizing: border-box;
    min-height: 100%;
    background: var(--primary-background-color, #fafafa);
  }
`;

class ViewPanel extends ShabbatClockView {
  static styles = [...ShabbatClockView.styles, panelStyles];
}
class SettingsPanel extends ShabbatClockSettings {
  static styles = [...ShabbatClockSettings.styles, panelStyles];
}

/** A dashboard card (use it in a view with the "panel" layout so it gets the full width). */
class ViewCard extends ShabbatClockView {
  private cardConfig: { kiosk?: boolean } = {};

  setConfig(config: { kiosk?: boolean }): void {
    this.cardConfig = config ?? {};
    this.kiosk = !!this.cardConfig.kiosk;
  }

  getCardSize(): number {
    return 8;
  }

  getGridOptions() {
    return { columns: "full", min_columns: 6 };
  }
}


safeDefine("shabbat-clock-view-panel", ViewPanel);
safeDefine("shabbat-clock-settings-panel", SettingsPanel);
safeDefine("shabbat-clock-view-card", ViewCard);

const w = window as unknown as { customCards?: Array<Record<string, unknown>> };
w.customCards = w.customCards ?? [];
w.customCards.push({
  type: "shabbat-clock-view-card",
  name: "Shabbat Clock (new look)",
  description: "All the Shabbat clocks at once",
  preview: false,
});
