/** A name a person can read: an entity id such as ``light.0x8c65...`` becomes its friendly name. */
export function friendlyName(
  states: Record<string, { attributes?: { friendly_name?: unknown } }> | undefined,
  text: string,
): string {
  if (!/^[a-z_]+\.[\w]+$/.test(text)) return text;
  const friendly = states?.[text]?.attributes?.friendly_name;
  return typeof friendly === "string" && friendly ? friendly : text;
}

/** The details of a log entry as "key=value" text, with a user id shown as that user's name. */
export function logDetails(entry: Record<string, unknown>, userNames: Record<string, string>): string {
  return Object.entries(entry)
    .filter(([key]) => key !== "ts" && key !== "event")
    .map(([key, value]) => {
      const text = typeof value === "object" ? JSON.stringify(value) : String(value);
      return `${key}=${userNames[text] ?? text}`;
    })
    .join(" ");
}
