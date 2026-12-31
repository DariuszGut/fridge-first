import { addDays, type Day } from './dates';
import { defaultEatBy } from './freshness';
import type { DateType, Item, Place } from './types';

/** What the form needs to know about a product to suggest dates. */
export type Suggestion = { fridgeDays: number; openedDays: number | null; packaged: boolean };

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

export function setDate(f: FormState, eatBy: Day, s: Suggestion): FormState {
  const basis = s.packaged && !f.item.openedOn ? 'package' : 'manual';
  return { item: { ...f.item, eatBy, basis, recheckOn: null }, dateSet: true };
}

export const setDateType = (f: FormState, dateType: DateType): FormState => ({ ...f, item: { ...f.item, dateType } });

export const setFrozenOn = (f: FormState, frozenOn: Day): FormState => ({ ...f, item: { ...f.item, frozenOn } });

export const setQuantity = (f: FormState, quantity: number): FormState => ({
  ...f,
  item: { ...f.item, quantity: Math.max(1, Math.min(99, quantity)) },
});

/** A second package of the same thing: closed, one piece, with its own printed date. */
export function anotherPackage(item: Item, id: string, eatBy: Day, today: Day): Item {
  return { ...item, id, place: 'fridge', quantity: 1, addedOn: today, openedOn: null, eatBy, basis: 'package', recheckOn: null, frozenOn: null };
}

export const inDays = (today: Day) => ({ week: addDays(today, 7), twoWeeks: addDays(today, 14), month: addDays(today, 30) });
