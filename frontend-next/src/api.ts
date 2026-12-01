// The WebSocket API of the integration, as seen from a page.

export interface Hass {
  connection: {
    sendMessagePromise<T>(message: Record<string, unknown>): Promise<T>;
    subscribeMessage<T>(
      callback: (event: T) => void,
      message: Record<string, unknown>,
    ): Promise<() => void>;
  };
  config: { time_zone: string; language?: string };
  language: string;
  locale?: { language: string };
  states: Record<string, { state: string; attributes: Record<string, any> }>;
  user?: { id: string; name: string; is_admin: boolean };
}

export interface ZoneView {
  id: string;
  name: string;
  enabled: boolean;
  mode: "schedule" | "always_on";
  entry_behavior: string;
  exit_action: string;
  skip_behavior: string;
  on_ranges: { from: string; to: string }[];
  revision: number;
  rooms: string[];
  lights: string[];
  skipped: boolean;
  skip_behavior_now: string | null;
  on_now: boolean;
}

export interface DeviceView {
  id: string;
  name: string;
  entity: string;
  entity_id: string | null;
  enabled: boolean;
  mode: string;
  settings: Record<string, any>;
  windows: { id: string; from: string; to: string; settings: Record<string, any> }[];
  outside_behavior: string;
  outside_settings: Record<string, any>;
  entry_behavior: string;
  entry_settings: Record<string, any>;
  exit_action: string;
  exit_settings: Record<string, any>;
  away_action: string;
  away_settings: Record<string, any>;
  skip_behavior: string;
  lead_actions: any[];
  exit_actions: any[];
  suspend_windows_during_native: boolean;
  guard: Record<string, any>;
  waiting_idle?: boolean;
  /** Appliance cycle (spec 10א.14): present when this device starts runs instead of holding a state. */
  cycle?: Record<string, any> | null;
  cycle_status?: { runs: { window: string; day: string; status: string; not_ready: string[]; tries: number }[]; starts_done: number; starts_max?: number };
  safety: { class: string; acks: any[]; allow_auto_on?: boolean; max_continuous_on_minutes?: number };
  revision: number;
  skipped: boolean;
  skip_behavior_now: string | null;
  window_now: string | null;
}

export interface State {
  role: "admin" | "member" | "viewer" | "none";
  now: string;
  time_zone: string;
  language: string;
  status: {
    phase: string;
    plan: "unknown" | "home" | "away";
    plan_source: string | null;
    answered_by: string | null;
    household: string;
    dry_run: boolean;
  };
  cycle: null | {
    id: string;
    entry_at: string;
    exit_at: string;
    candle_lighting: string;
    havdalah: string;
    extended: boolean;
  };
  next_entry: string | null;
  next_exit: string | null;
  phones: { id: string; name: string; presence: string | null; counts_for_presence: boolean }[];
  zones: ZoneView[];
  devices: DeviceView[];
  checklist: { uid: string; summary: string; done: boolean }[];
  display: { zero: "top" | "bottom"; direction: "cw" | "ccw"; grid_minutes: 15 | 30 };
  settings?: Record<string, any> & { revision: number };
  /** The language this person chose for Shabbat Clock (null: same as their Home Assistant profile). */
  /** Order of the clocks on the view page: "zone:<id>" / "device:<id>" keys. */
  order: string[];
  /** Names from the Jewish Calendar sensors, when they are enabled. */
  calendar: { holiday: string | null; parasha: string | null };
  /** Clocks the view page leaves out (they keep working). */
  hidden: string[];
  ui_language: string | null;
  available_languages: string[];
}

export class Api {
  constructor(private hass: Hass) {}

  call<T = any>(command: string, data: Record<string, unknown> = {}): Promise<T> {
    return this.hass.connection.sendMessagePromise<T>({ type: `shabbat_clock/${command}`, ...data });
  }

  subscribe(callback: (event: any) => void): Promise<() => void> {
    return this.hass.connection.subscribeMessage(callback, { type: "shabbat_clock/subscribe" });
  }
}

/** A short text for an error coming back from the server. */
export function errorText(err: unknown): string {
  if (err && typeof err === "object" && "message" in err) return String((err as any).message);
  return String(err);
}
