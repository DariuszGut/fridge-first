/** Lower case, without Polish or other accents, so "zolty" finds "Żółty". */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/ł/g, 'l')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

/** 0 = the name starts with the query, 1 = a later word does, 2 = an alias does, null = no match. */
export function matchRank(query: string, name: string, aliases: string[] = []): number | null {
  const q = normalize(query);
  if (!q) return 0;
  const n = normalize(name);
  if (n.startsWith(q)) return 0;
  if (n.split(/\s+/).some((w) => w.startsWith(q))) return 1;
  if (aliases.some((a) => normalize(a).split(/\s+/).some((w) => w.startsWith(q)) || normalize(a).startsWith(q))) return 2;
  return null;
}
