import { groupOf } from '@/data/catalog';
import { daysBetween, type Day } from './dates';
import type { Item, LogEntry } from './types';

/** How long a finished product stays a suggestion. */
export const RUN_OUT_DAYS = 30;

const keyOf = (p: { productId: string | null; name: string | null }) => `${p.productId ?? ''}|${(p.name ?? '').trim().toLocaleLowerCase()}`;

/** Products that were at home and are not any more, the latest first. Leftovers are nothing to buy. */
export function ranOut(items: Item[], log: LogEntry[], today: Day): LogEntry[] {
  const seen = new Set(items.map(keyOf));
  return log
    .map((entry, order) => ({ entry, order }))
    .sort((a, b) => b.entry.day.localeCompare(a.entry.day) || b.order - a.order)
    .map(({ entry }) => entry)
    .filter((entry) => {
      const key = keyOf(entry);
      if (seen.has(key)) return false;
      seen.add(key);
      return !entry.skip && daysBetween(entry.day, today) <= RUN_OUT_DAYS && groupOf(entry.productId) !== 'meals';
    });
}

/** Stops suggesting a product until it is at home and runs out again. */
export function skipRunOut(log: LogEntry[], product: LogEntry): LogEntry[] {
  return log.map((entry) => (keyOf(entry) === keyOf(product) ? { ...entry, skip: true } : entry));
}
