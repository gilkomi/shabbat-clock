// Search inside a list of options (pure, so it can be tested without a browser).

export interface Option {
  id: string;
  name: string;
  /** A second, smaller line such as the entity id. */
  sub?: string;
}

/** Lower case and drop accents/punctuation noise so "Toilet-Sync" finds "toilet sync". */
export function normalize(text: string): string {
  return text
    .toLocaleLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f\u0591-\u05c7]/g, "") // accents and Hebrew points
    .replace(/[_\-.]+/g, " ")
    .trim();
}

/**
 * Options that match every word of the query in the name or the second line, without the
 * ones already chosen. Names that start with the query come first. An empty query lists all.
 */
export function filterOptions(options: Option[], query: string, chosen: string[] = []): Option[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  const taken = new Set(chosen);
  const rank = (option: Option): number => (normalize(option.name).startsWith(words[0] ?? "") ? 0 : 1);
  return options
    .filter((option) => !taken.has(option.id))
    .filter((option) => {
      const haystack = normalize(`${option.name} ${option.sub ?? ""}`);
      return words.every((word) => haystack.includes(word));
    })
    .sort((a, b) => (words.length ? rank(a) - rank(b) : 0));
}
