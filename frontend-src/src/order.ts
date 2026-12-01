// The order and visibility of the clocks on the view page (pure, so it can be tested).
// A clock is named by a key: "zone:<id>" or "device:<id>".

/** Move a clock one place earlier (delta -1) or later (+1); the list is left alone at the ends. */
export function moveKey(order: string[], key: string, delta: number): string[] {
  const index = order.indexOf(key);
  const target = index + delta;
  if (index < 0 || target < 0 || target >= order.length) return [...order];
  const next = [...order];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

/** The hidden list with a clock added or removed. */
export function setHidden(hidden: string[], key: string, hide: boolean): string[] {
  const without = hidden.filter((item) => item !== key);
  return hide ? [...without, key] : without;
}

/** The keys to draw, in order; hidden ones only while arranging. */
export function visibleKeys(order: string[], hidden: string[], showHidden: boolean): string[] {
  return showHidden ? [...order] : order.filter((key) => !hidden.includes(key));
}

export function kindOf(key: string): "zone" | "device" {
  return key.startsWith("device:") ? "device" : "zone";
}

export function idOf(key: string): string {
  return key.slice(key.indexOf(":") + 1);
}
