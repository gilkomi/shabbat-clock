// Runtime translations: the page asks for its language, falls back to the base language
// and then to English. A missing key shows the English text, never an error.

type Dict = Record<string, string>;

const cache = new Map<string, Dict>();
let current: Dict = {};
let fallback: Dict = {};
let base = "";

function fileUrl(lang: string): string {
  return new URL(`./translations/${lang}.json`, import.meta.url).toString();
}

async function load(lang: string): Promise<Dict> {
  if (cache.has(lang)) return cache.get(lang)!;
  try {
    const response = await fetch(fileUrl(lang));
    const data = response.ok ? ((await response.json()) as Dict) : {};
    cache.set(lang, data);
    return data;
  } catch {
    cache.set(lang, {});
    return {};
  }
}

/** Languages written right to left. The dial never flips, only the page around it. */
const RTL = new Set(["he", "ar", "fa", "ur"]);

export function directionOf(lang: string): "rtl" | "ltr" {
  return RTL.has(lang.split("-")[0]) ? "rtl" : "ltr";
}

export async function setLanguage(lang: string): Promise<void> {
  if (lang === base) return;
  base = lang;
  fallback = await load("en");
  const short = lang.split("-")[0];
  const exact = lang !== "en" ? await load(lang) : {};
  const general = short !== lang && short !== "en" ? await load(short) : {};
  current = { ...general, ...exact };
}

export function t(key: string, vars: Record<string, string | number> = {}): string {
  const text = current[key] ?? fallback[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? `{${name}}`));
}

/** Used by tests: install dictionaries without fetching. */
export function _useDictionaries(main: Dict, english: Dict = main): void {
  current = main;
  fallback = english;
}
