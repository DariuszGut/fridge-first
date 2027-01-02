import { addDays, daysBetween, type Day } from './dates';
import { defaultEatBy } from './freshness';
import type { DateType, Item, Place, Spot } from './types';

/** What the form needs to know about a product to suggest dates. */
export type Suggestion = { fridgeDays: number; openedDays: number | null; packaged: boolean; dateType: DateType };

export const MAX_GRAMS = 99999;
export const MAX_NOTE = 200;
export const MAX_LIMIT = 365;

/**
 * The form edits an ordinary item. As long as the person has not set the date, it follows the other answers:
 * opened or closed, and since when.
 */
export type FormState = { item: Item; dateSet: boolean };

const suggest = (item: Item, s: Suggestion): Item => ({
  ...item,
  ...defaultEatBy({ addedOn: item.addedOn, openedOn: item.openedOn, fridgeDays: s.fridgeDays, openedDays: s.openedDays }),
});

export function setPlace(f: FormState, place: Place, today: Day, s: Suggestion): FormState {
  if (place === f.item.place) return f;
  const item = { ...f.item, place, recheckOn: null };
  if (place === 'freezer') return { item: { ...item, frozenOn: today, eatBy: null }, dateSet: false };
  // Food coming out of the freezer counts from today.
  return { item: suggest({ ...item, frozenOn: null, addedOn: today }, s), dateSet: false };
}

export function setOpened(f: FormState, openedOn: Day | null, s: Suggestion): FormState {
  // The printed date no longer decides after opening, and an after-opening date means nothing on a closed package.
  return { item: suggest({ ...f.item, openedOn, recheckOn: null }, s), dateSet: false };
}

export function setDate(f: FormState, eatBy: Day): FormState {
  const basis = f.item.openedOn ? 'manual' : 'package';
  return { item: { ...f.item, eatBy, basis, recheckOn: null }, dateSet: true };
}

/** What is printed on a closed product. Loose products have no date unless the person says otherwise. */
export type DateKind = DateType | 'none';

export function dateKindOf(item: Item, s: Pick<Suggestion, 'packaged'>): DateKind {
  if (item.basis === 'limit' || (!s.packaged && item.basis !== 'package')) return 'none';
  return item.dateType;
}

export function setDateKind(f: FormState, kind: DateKind, s: Suggestion): FormState {
  const now = dateKindOf(f.item, s);
  if (kind === now) return f;
  // Without a printed date the product itself decides if it is unsafe afterwards: raw meat is, carrots are not.
  if (kind === 'none') return setLimit({ ...f, item: { ...f.item, dateType: s.dateType } }, s.fridgeDays);
  if (now !== 'none') return { ...f, item: { ...f.item, dateType: kind } };
  return { item: { ...f.item, dateType: kind, basis: 'package', recheckOn: null }, dateSet: false };
}

/** The most days a product may stay in the fridge, counted from the day it was put in. */
export const limitOf = (item: Item): number => Math.max(0, item.eatBy ? daysBetween(item.addedOn, item.eatBy) : 0);

export function setLimit(f: FormState, days: number): FormState {
  const eatBy = addDays(f.item.addedOn, Math.max(1, Math.min(MAX_LIMIT, days)));
  return { item: { ...f.item, eatBy, basis: 'limit', recheckOn: null }, dateSet: true };
}

export const setGrams = (f: FormState, grams: number | null): FormState => ({ ...f, item: { ...f.item, grams } });

export const setNote = (f: FormState, note: string): FormState => ({ ...f, item: { ...f.item, note: note || null } });

export const setSpot = (f: FormState, spot: Spot): FormState => ({ ...f, item: { ...f.item, spot } });

export const setFrozenOn = (f: FormState, frozenOn: Day): FormState => ({ ...f, item: { ...f.item, frozenOn } });

export const setQuantity = (f: FormState, quantity: number): FormState => ({
  ...f,
  item: { ...f.item, quantity: Math.max(1, Math.min(99, quantity)) },
});

/** A second package of the same thing: closed, one piece, with its own printed date. */
export function anotherPackage(item: Item, id: string, eatBy: Day, today: Day): Item {
  return { ...item, id, place: 'fridge', quantity: 1, addedOn: today, openedOn: null, eatBy, basis: item.basis === 'limit' ? 'limit' : 'package', recheckOn: null, frozenOn: null };
}

export const inDays = (today: Day) => ({ week: addDays(today, 7), twoWeeks: addDays(today, 14), month: addDays(today, 30) });
