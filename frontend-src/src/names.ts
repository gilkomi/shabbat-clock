/** A name a person can read: an entity id such as ``light.0x8c65...`` becomes its friendly name. */
export function friendlyName(
  states: Record<string, { attributes?: { friendly_name?: unknown } }> | undefined,
  text: string,
): string {
  if (!/^[a-z_]+\.[\w]+$/.test(text)) return text;
  const friendly = states?.[text]?.attributes?.friendly_name;
  return typeof friendly === "string" && friendly ? friendly : text;
}
