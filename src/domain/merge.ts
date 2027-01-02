import type { Item, LogEntry, Shared } from './types';

/**
 * Three-way merge of a shared fridge. `base` is what this phone and the server last agreed on, so the
 * difference between `base` and `local` is what happened here, and everything else happened elsewhere.
 */

/** Enough for the shopping suggestions; the shared document has a size limit. */
export const SHARED_LOG = 300;

const same = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b);

/** These only make sense together: a date from one phone must not meet a state from the other. */
const STATE: (keyof Item)[] = ['place', 'addedOn', 'openedOn', 'eatBy', 'basis', 'dateType', 'recheckOn', 'frozenOn'];

function mergeItem(base: Item, local: Item, server: Item): Item | null {
  const out: Record<string, unknown> = { ...server };
  const mine = (key: keyof Item) => !same(local[key], base[key]);
  const stateIsMine = STATE.some(mine);
  for (const key of Object.keys(local) as (keyof Item)[]) {
    if (STATE.includes(key) ? stateIsMine : mine(key)) out[key] = local[key];
  }
  // Two people each ate one of four: two are left, not three.
  const quantity = server.quantity + local.quantity - base.quantity;
  return quantity > 0 ? ({ ...out, quantity: Math.min(99, quantity) } as Item) : null;
}

/** One phone finished the product while the other added more of it: what was added stays. */
function afterRemoval(base: Item, left: Item): Item | null {
  return left.quantity > base.quantity ? { ...left, quantity: left.quantity - base.quantity } : null;
}

export function mergeItems(base: Item[], local: Item[], server: Item[]): Item[] {
  const before = new Map(base.map((i) => [i.id, i]));
  const here = new Map(local.map((i) => [i.id, i]));
  const there = new Set(server.map((i) => i.id));
  const merged = server.map((s) => {
    const b = before.get(s.id);
    const l = here.get(s.id);
    if (!b) return l ?? s;
    return l ? mergeItem(b, l, s) : afterRemoval(b, s);
  });
  const rest = local.filter((l) => !there.has(l.id)).map((l) => {
    const b = before.get(l.id);
    return b ? afterRemoval(b, l) : l;
  });
  return [...merged, ...rest].filter((i): i is Item => i !== null);
}

export function mergeLog(base: LogEntry[], local: LogEntry[], server: LogEntry[]): LogEntry[] {
  const before = new Map(base.map((e) => [e.id, e]));
  const here = new Map(local.map((e) => [e.id, e]));
  const there = new Set(server.map((e) => e.id));
  const merged = server.flatMap((s) => {
    const b = before.get(s.id);
    const l = here.get(s.id);
    if (!l) return b ? [] : [s];
    return [!b || l.skip !== b.skip ? { ...s, skip: l.skip } : s];
  });
  const all = [...merged, ...local.filter((l) => !there.has(l.id) && !before.has(l.id))];
  return all
    .map((entry, order) => ({ entry, order }))
    .sort((a, b) => a.entry.day.localeCompare(b.entry.day) || a.order - b.order)
    .map(({ entry }) => entry);
}

export function merge(base: Shared, local: Shared, server: Shared): Shared {
  return { items: mergeItems(base.items, local.items, server.items), log: mergeLog(base.log, local.log, server.log) };
}

/**
 * What goes to the server: the older part of the log stays on the phone. Every phone has to pick the same
 * entries of one day, or they would keep replacing each other's choice.
 */
export function forServer(data: Shared): Shared {
  if (data.log.length <= SHARED_LOG) return { items: data.items, log: data.log };
  const newest = [...data.log].sort((a, b) => b.day.localeCompare(a.day) || b.id.localeCompare(a.id)).slice(0, SHARED_LOG);
  const kept = new Set(newest.map((e) => e.id));
  return { items: data.items, log: data.log.filter((e) => kept.has(e.id)) };
}

export const sameShared = (a: Shared, b: Shared) => same(byId(a.items), byId(b.items)) && same(byId(a.log), byId(b.log));

/** The order of products and of keys does not matter. */
function byId<T extends { id: string }>(list: T[]): unknown {
  return [...list].sort((a, b) => a.id.localeCompare(b.id)).map((x) => Object.entries(x).sort(([a], [b]) => a.localeCompare(b)));
}
