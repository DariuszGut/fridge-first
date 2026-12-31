import { addDays, daysBetween, earlier, type Day } from './dates';
import type { DateBasis, Item } from './types';

export type Urgency = 'past' | 'today' | 'soon' | 'later' | 'frozen';

/** How far ahead "soon" and the morning reminder look. */
export const SOON_DAYS = 3;
/** "Still good" asks again after this many days. */
export const RECHECK_DAYS = 2;

/** The day the list sorts by: the next check for a product found still good, otherwise its date. */
export function dueDay(item: Item): Day | null {
  if (item.place === 'freezer') return null;
  return item.recheckOn ?? item.eatBy;
}

export function daysLeft(item: Item, today: Day): number | null {
  const due = dueDay(item);
  return due === null ? null : daysBetween(today, due);
}

export function urgencyOf(item: Item, today: Day): Urgency {
  const left = daysLeft(item, today);
  if (left === null) return 'frozen';
  if (left < 0) return 'past';
  if (left === 0) return 'today';
  return left <= SOON_DAYS ? 'soon' : 'later';
}

/** Most urgent first; ties keep the older product on top. */
export function byUrgency(a: Item, b: Item): number {
  return (dueDay(a) ?? '9999').localeCompare(dueDay(b) ?? '9999') || a.addedOn.localeCompare(b.addedOn) || a.id.localeCompare(b.id);
}

/** Longest in the freezer first. */
export function byFrozenOn(a: Item, b: Item): number {
  return (a.frozenOn ?? a.addedOn).localeCompare(b.frozenOn ?? b.addedOn) || a.id.localeCompare(b.id);
}

export function defaultEatBy(input: {
  addedOn: Day;
  openedOn: Day | null;
  fridgeDays: number;
  openedDays: number | null;
}): { eatBy: Day; basis: DateBasis } {
  if (input.openedOn && input.openedDays !== null) {
    return { eatBy: addDays(input.openedOn, input.openedDays), basis: 'opened' };
  }
  return { eatBy: addDays(input.addedOn, input.fridgeDays), basis: 'estimate' };
}

/** Opening a package can only bring its date closer, never push it back. */
export function openedEatBy(current: Day | null, openedOn: Day, openedDays: number): Day {
  const afterOpening = addDays(openedOn, openedDays);
  return current ? earlier(current, afterOpening) : afterOpening;
}
