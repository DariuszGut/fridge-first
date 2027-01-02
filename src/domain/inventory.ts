import { addDays, type Day } from './dates';
import { openedEatBy, RECHECK_DAYS } from './freshness';
import type { Item, LogEntry, Outcome } from './types';

/** Every function returns new data and leaves its input alone, so undo is just the previous array. */

const clamp = (n: number, max: number) => Math.max(1, Math.min(Math.floor(n), max));

/**
 * Applies `change` to `count` pieces of one entry. When some pieces stay as they were,
 * the changed ones become an entry of their own.
 */
function changePieces(items: Item[], id: string, count: number, newId: string, change: (item: Item) => Item): Item[] {
  return items.flatMap((item) => {
    if (item.id !== id) return [item];
    const n = clamp(count, item.quantity);
    if (n === item.quantity) return [change(item)];
    return [{ ...item, quantity: item.quantity - n }, { ...change(item), id: newId, quantity: n }];
  });
}

export function removePieces(
  items: Item[],
  id: string,
  count: number,
  outcome: Outcome,
  today: Day,
): { items: Item[]; entry: Omit<LogEntry, 'id'> | null } {
  const target = items.find((i) => i.id === id);
  if (!target) return { items, entry: null };
  const n = clamp(count, target.quantity);
  return {
    items: items.flatMap((i) => (i.id !== id ? [i] : i.quantity > n ? [{ ...i, quantity: i.quantity - n }] : [])),
    entry: { day: today, productId: target.productId, name: target.name, quantity: n, outcome, note: target.note, skip: false },
  };
}

export function openPieces(items: Item[], id: string, count: number, newId: string, today: Day, openedDays: number): Item[] {
  return changePieces(items, id, count, newId, (item) => {
    const eatBy = openedEatBy(item.eatBy, today, openedDays);
    // A printed date that comes first stays the reason for the due date.
    return { ...item, openedOn: today, eatBy, basis: eatBy === item.eatBy ? item.basis : 'opened' };
  });
}

export function freezePieces(items: Item[], id: string, count: number, newId: string, today: Day): Item[] {
  return changePieces(items, id, count, newId, (item) => ({
    ...item,
    place: 'freezer',
    frozenOn: today,
    eatBy: null,
    recheckOn: null,
  }));
}

export function markStillGood(items: Item[], id: string, today: Day): Item[] {
  return items.map((i) => (i.id === id ? { ...i, recheckOn: addDays(today, RECHECK_DAYS) } : i));
}

const sameName = (a: string | null, b: string | null) =>
  (a ?? '').trim().toLocaleLowerCase() === (b ?? '').trim().toLocaleLowerCase();

/** The same product with the same date, weight and note, in the same place and in the same state. */
export function findDuplicate(items: Item[], candidate: Item): Item | undefined {
  return items.find(
    (i) =>
      i.id !== candidate.id &&
      i.productId === candidate.productId &&
      sameName(i.name, candidate.name) &&
      i.place === candidate.place &&
      i.eatBy === candidate.eatBy &&
      i.openedOn === candidate.openedOn &&
      i.grams === candidate.grams &&
      sameName(i.note, candidate.note) &&
      (i.place === 'fridge' || i.frozenOn === candidate.frozenOn),
  );
}

export function addPieces(items: Item[], id: string, count: number): Item[] {
  return items.map((i) => (i.id === id ? { ...i, quantity: Math.min(99, i.quantity + count) } : i));
}

/** Recently added products, newest first, one entry per product. */
export function recentProducts(items: Item[], log: LogEntry[], limit: number): { productId: string | null; name: string | null }[] {
  const all = [
    ...items.map((i) => ({ day: i.addedOn, productId: i.productId, name: i.name })),
    ...log.map((l) => ({ day: l.day, productId: l.productId, name: l.name })),
  ].sort((a, b) => b.day.localeCompare(a.day));
  const seen = new Set<string>();
  const out: { productId: string | null; name: string | null }[] = [];
  for (const { productId, name } of all) {
    const key = `${productId ?? ''}|${(name ?? '').toLocaleLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ productId, name });
    if (out.length === limit) break;
  }
  return out;
}
