// The list of every clock (light zones and devices together), grouped for display.
// Pure functions (no DOM) so they can be tested.

export type ClockKind = "zone" | "device";
export type GroupBy = "room" | "type";

export interface ClockRow {
  kind: ClockKind;
  id: string;
  name: string;
  enabled: boolean;
  /** "lights", or the adapter name of a device ("onoff", "climate", "cover", ...), or "cycle". */
  type: string;
  /** Names of the rooms (areas) it works in; empty when unknown. */
  rooms: string[];
  /** A short second line: rooms for a zone, the entity id for a device. */
  sub: string;
}

export interface ClockGroup {
  /** "type:<type>", "room:<name>" or "other". */
  key: string;
  type?: string;
  room?: string;
  rows: ClockRow[];
}

const TYPE_ORDER = ["lights", "climate", "cover", "onoff", "fan", "media", "cycle", "activation"];

const byName = (a: ClockRow, b: ClockRow) => a.name.localeCompare(b.name);

/** Group the rows. In "room" mode a zone appears under each of its rooms, a device under its area. */
export function groupClocks(rows: ClockRow[], by: GroupBy): ClockGroup[] {
  if (by === "type") {
    const groups = new Map<string, ClockRow[]>();
    for (const row of rows) groups.set(row.type, [...(groups.get(row.type) ?? []), row]);
    return [...groups.entries()]
      .sort(([a], [b]) => {
        const ia = TYPE_ORDER.indexOf(a);
        const ib = TYPE_ORDER.indexOf(b);
        return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
      })
      .map(([type, list]) => ({ key: `type:${type}`, type, rows: list.sort(byName) }));
  }
  const rooms = new Map<string, ClockRow[]>();
  const other: ClockRow[] = [];
  for (const row of rows) {
    if (row.rooms.length === 0) other.push(row);
    for (const room of row.rooms) rooms.set(room, [...(rooms.get(room) ?? []), row]);
  }
  const groups: ClockGroup[] = [...rooms.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([room, list]) => ({ key: `room:${room}`, room, rows: list.sort(byName) }));
  if (other.length) groups.push({ key: "other", rows: other.sort(byName) });
  return groups;
}
