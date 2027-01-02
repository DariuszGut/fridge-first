import { GROUP_IDS, groupOf, type GroupId } from '@/data/catalog';
import { byUrgency } from './freshness';
import type { Item, Place } from './types';

/** One product at home: every package of it in the same place, whatever its date. */
export type StockLine = { key: string; name: string; place: Place; pieces: number; /** Total weight; null unless every package has one. */ grams: number | null; items: Item[] };
export type StockGroup = { id: GroupId; lines: StockLine[] };

/** Worth a look in the shop even when there is nothing left of them. */
const STAPLES: GroupId[] = ['fruit', 'vegetables', 'meat', 'dairy'];

/** Everything at home by category and then by name. Staple categories stay in when they are empty. */
export function stockOf(items: Item[], nameOf: (item: Item) => string, language: string): StockGroup[] {
  const lines = new Map<string, StockLine>();
  for (const item of [...items].sort(byUrgency)) {
    const name = nameOf(item).trim();
    const key = `${item.place}/${name.toLocaleLowerCase(language)}`;
    const line = lines.get(key) ?? { key, name, place: item.place, pieces: 0, grams: 0, items: [] };
    line.pieces += item.quantity;
    line.grams = line.grams !== null && item.grams ? line.grams + item.grams * item.quantity : null;
    line.items.push(item);
    lines.set(key, line);
  }
  const sorted = [...lines.values()].sort((a, b) => a.name.localeCompare(b.name, language, { sensitivity: 'accent' }) || b.place.localeCompare(a.place));
  return GROUP_IDS.map((id) => ({ id, lines: sorted.filter((l) => groupOf(l.items[0].productId) === id) })).filter((g) => g.lines.length || STAPLES.includes(g.id));
}
