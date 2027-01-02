import { randomUUID } from 'expo-crypto';
import { CUSTOM_DAYS, productById } from '@/data/catalog';
import type { Day } from '@/domain/dates';
import { defaultEatBy, RECHECK_DAYS } from '@/domain/freshness';
import { addPieces, findDuplicate, freezePieces, markStillGood, openPieces, removePieces } from '@/domain/inventory';
import { skipRunOut } from '@/domain/run-out';
import type { Item, LogEntry, Outcome } from '@/domain/types';
import type { Strings } from '@/i18n/strings';
import { change, getData } from './store';

export const newId = () => randomUUID();

export function openedDaysOf(item: Pick<Item, 'productId'>): number | null {
  const product = productById(item.productId);
  return product ? product.openedDays : CUSTOM_DAYS.opened;
}

export function finish(item: Item, count: number, outcome: Outcome, today: Day, name: string, t: Strings) {
  const text = outcome === 'eaten' ? t.msgEaten(name, count) : outcome === 'wasted' ? t.msgWasted(name, count) : t.msgTakenOut(name);
  const { items, entry } = removePieces(getData().items, item.id, count, outcome, today);
  change({ items, entry: entry && { ...entry, id: newId() } }, text);
}

/** Takes a product off the shopping suggestions. */
export function dontBuy(product: LogEntry, name: string, t: Strings) {
  const { items, log } = getData();
  change({ items, log: skipRunOut(log, product) }, t.msgDontBuy(name));
}

export function open(item: Item, count: number, today: Day, t: Strings) {
  const days = openedDaysOf(item);
  if (days === null) return;
  const id = newId();
  const items = openPieces(getData().items, item.id, count, id, today, days);
  const changed = items.find((i) => i.id === (count < item.quantity ? id : item.id));
  change({ items }, changed?.eatBy ? t.msgOpened(changed.eatBy) : t.msgSaved);
}

export function freeze(item: Item, count: number, today: Day, t: Strings) {
  change({ items: freezePieces(getData().items, item.id, count, newId(), today) }, t.msgFrozen);
}

export function stillGood(item: Item, today: Day, t: Strings) {
  change({ items: markStillGood(getData().items, item.id, today) }, t.msgStillGood(RECHECK_DAYS));
}

/** A product with suggested dates, as if it was put away today. */
export function draft(productId: string | null, name: string | null, today: Day): Item {
  const product = productById(productId);
  const freezerOnly = product?.fridgeDays === null;
  const due = freezerOnly
    ? null
    : defaultEatBy({
        addedOn: today,
        openedOn: null,
        fridgeDays: product?.fridgeDays ?? CUSTOM_DAYS.fridge,
        openedDays: product ? product.openedDays : CUSTOM_DAYS.opened,
      });
  return {
    id: newId(),
    productId: product ? product.id : null,
    name: product ? null : name,
    photo: { kind: 'set', key: product?.photos[0] ?? 'pojemnik' },
    place: freezerOnly ? 'freezer' : 'fridge',
    spot: null,
    quantity: 1,
    grams: null,
    note: null,
    addedOn: today,
    openedOn: null,
    eatBy: due?.eatBy ?? null,
    basis: due?.basis ?? 'estimate',
    dateType: product?.dateType ?? 'bestBefore',
    recheckOn: null,
    frozenOn: freezerOnly ? today : null,
  };
}

/** Adds products in one step. The same product with the same date only grows by the number of pieces. */
export function addAll(added: Item[], text: string) {
  let items = getData().items;
  for (const item of added) {
    const twin = findDuplicate(items, item);
    items = twin ? addPieces(items, twin.id, item.quantity) : [...items, item];
  }
  change({ items }, text);
}

export function replace(item: Item, t: Strings) {
  change({ items: getData().items.map((i) => (i.id === item.id ? item : i)) }, t.msgSaved);
}
