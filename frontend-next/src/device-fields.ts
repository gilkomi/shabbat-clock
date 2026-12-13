// What can be set for each kind of device, built from what the entity itself reports.
// Pure functions (no DOM) so they can be tested. The server validates again.

export type AdapterName = "onoff" | "fan" | "climate" | "cover" | "media" | "activation";

export interface Field {
  key: string;
  type: "bool" | "number" | "select" | "text" | "cover";
  options?: string[];
  min?: number;
  max?: number;
  step?: number;
  /** Shown in the UI; the translation key is `field.<key>`. */
}

const DOMAINS: Record<string, AdapterName> = {
  switch: "onoff",
  input_boolean: "onoff",
  fan: "fan",
  climate: "climate",
  cover: "cover",
  media_player: "media",
  scene: "activation",
  script: "activation",
};

export function adapterOf(entityId: string | null | undefined): AdapterName | null {
  if (!entityId) return null;
  return DOMAINS[entityId.split(".")[0]] ?? null;
}

type Attrs = Record<string, any>;

const list = (value: unknown): string[] | undefined =>
  Array.isArray(value) ? value.map(String) : undefined;

export function fieldsFor(adapter: AdapterName, attrs: Attrs = {}): Field[] {
  switch (adapter) {
    case "onoff":
      return [{ key: "on", type: "bool" }];
    case "fan":
      return [
        { key: "on", type: "bool" },
        { key: "percentage", type: "number", min: 0, max: 100, step: 1 },
        ...(list(attrs.preset_modes)
          ? [{ key: "preset_mode", type: "select" as const, options: list(attrs.preset_modes) }]
          : []),
      ];
    case "climate": {
      const fields: Field[] = [
        { key: "hvac_mode", type: "select", options: list(attrs.hvac_modes) ?? ["off", "cool", "heat"] },
      ];
      const dual = attrs.target_temp_low !== undefined && attrs.target_temp_high !== undefined;
      const temperature = {
        type: "number" as const,
        min: attrs.min_temp,
        max: attrs.max_temp,
        step: attrs.target_temp_step ?? 0.5,
      };
      if (dual) {
        fields.push({ key: "target_temp_low", ...temperature }, { key: "target_temp_high", ...temperature });
      } else {
        fields.push({ key: "temperature", ...temperature });
      }
      if (list(attrs.fan_modes)) fields.push({ key: "fan_mode", type: "select", options: list(attrs.fan_modes) });
      if (list(attrs.preset_modes))
        fields.push({ key: "preset_mode", type: "select", options: list(attrs.preset_modes) });
      if (list(attrs.swing_modes))
        fields.push({ key: "swing_mode", type: "select", options: list(attrs.swing_modes) });
      return fields;
    }
    case "cover":
      // one simple choice: Open, Closed, or a percentage (tilt only when the cover has it)
      return [
        { key: "cover", type: "cover" },
        ...(attrs.current_tilt_position !== undefined || attrs.tilt_position !== undefined
          ? [{ key: "tilt_position", type: "number" as const, min: 0, max: 100, step: 1 }]
          : []),
      ];
    case "media":
      return [{ key: "on", type: "bool" }];
    case "activation":
      return [{ key: "activate", type: "bool" }];
  }
}

/** The settings a new window starts with. */
export function defaultSettings(adapter: AdapterName, attrs: Attrs = {}): Record<string, any> {
  switch (adapter) {
    case "onoff":
    case "fan":
      return { on: true };
    case "media":
      return { on: false };
    case "activation":
      return { activate: true };
    case "cover":
      return { state: "closed" };
    case "climate": {
      const mode = (list(attrs.hvac_modes) ?? []).find((m) => m !== "off") ?? "cool";
      return { hvac_mode: mode, temperature: attrs.min_temp && attrs.max_temp ? Math.round((attrs.min_temp + attrs.max_temp) / 2) : 24 };
    }
  }
}

/** Drop empty values and the keys that exclude each other, so the server accepts the settings. */
export function cleanSettings(adapter: AdapterName, raw: Record<string, any>): Record<string, any> {
  const out: Record<string, any> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (value === "" || value === undefined || value === null || Number.isNaN(value)) continue;
    out[key] = value;
  }
  if (adapter === "cover" && "state" in out && "position" in out) delete out.state;
  if (adapter === "climate" && "temperature" in out && ("target_temp_low" in out || "target_temp_high" in out)) {
    delete out.temperature;
  }
  return out;
}

/** A short text that describes a window's settings on its arc. */
export function describeSettings(settings: Record<string, any>): string {
  const parts: string[] = [];
  if (settings.hvac_mode) parts.push(String(settings.hvac_mode));
  if (settings.temperature !== undefined) parts.push(`${settings.temperature}°`);
  if (settings.target_temp_low !== undefined) parts.push(`${settings.target_temp_low}–${settings.target_temp_high}°`);
  if (settings.fan_mode) parts.push(String(settings.fan_mode));
  if (settings.percentage !== undefined) parts.push(`${settings.percentage}%`);
  if (settings.position !== undefined) parts.push(`${settings.position}%`);
  if (settings.state) parts.push(String(settings.state));
  if (settings.on !== undefined && parts.length === 0) parts.push(settings.on ? "on" : "off");
  if (settings.activate) parts.push("▶");
  if (settings.program) parts.push(String(settings.program));
  return parts.join(" ");
}

export const SAFETY_CLASSES = ["none", "motion", "heating", "water", "access"];

export type CoverChoice = "" | "open" | "closed" | "percent";

/** What a cover's settings say, as the one choice shown in the form. */
export function coverChoice(values: Record<string, any>): CoverChoice {
  if (values.position !== undefined && values.position !== "") return "percent";
  if (values.state === "open") return "open";
  if (values.state === "closed") return "closed";
  return "";
}

/** The settings for a choice; the other cover keys (tilt) are kept. */
export function withCoverChoice(
  values: Record<string, any>,
  choice: CoverChoice,
  percent = 50,
): Record<string, any> {
  const { state: _s, position: _p, ...rest } = values;
  if (choice === "open") return { ...rest, state: "open" };
  if (choice === "closed") return { ...rest, state: "closed" };
  if (choice === "percent") return { ...rest, position: percent };
  return rest;
}
