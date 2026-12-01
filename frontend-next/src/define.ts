/**
 * Define a custom element once. Home Assistant can evaluate this bundle twice (once as an
 * extra module of the page, once as the panel's module) and its scoped registry then refuses
 * a second `define` of the same name, which would break the page.
 */
export function safeDefine(name: string, constructor: CustomElementConstructor): void {
  if (!customElements.get(name)) customElements.define(name, constructor);
}
