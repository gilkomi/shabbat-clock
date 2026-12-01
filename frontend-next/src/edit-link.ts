// "Open this clock for editing": the view page links to the settings page with ?edit=zone:<id>
// or ?edit=device:<id>, and the settings page reads it on load.

export const SETTINGS_PATH = "/shabbat-clock-settings-next";

export type EditKind = "zone" | "device";

export function editUrl(kind: EditKind, id: string): string {
  return `${SETTINGS_PATH}?edit=${kind}:${encodeURIComponent(id)}`;
}

export function parseEdit(search: string): { kind: EditKind; id: string } | null {
  const value = new URLSearchParams(search).get("edit");
  if (!value) return null;
  const cut = value.indexOf(":");
  const kind = value.slice(0, cut);
  const id = value.slice(cut + 1);
  if ((kind !== "zone" && kind !== "device") || !id) return null;
  return { kind, id };
}

/** Navigate inside Home Assistant (it listens for "location-changed"). */
export function navigate(path: string): void {
  history.pushState(null, "", path);
  window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
}

/** True when a double click landed on something that has its own meaning. */
export function isInteractive(target: EventTarget | null): boolean {
  const node = target as Element | null;
  return !!node?.closest?.("input, button, select, textarea, summary, a, label");
}
