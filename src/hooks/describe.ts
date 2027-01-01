import { daysBetween, type Day } from '@/domain/dates';
import { daysLeft, urgencyOf } from '@/domain/freshness';
import type { Item } from '@/domain/types';
import type { Strings } from '@/i18n/strings';
import { tags } from '@/theme';

/** What a list row says under the name and on its tag. */
export function describe(item: Item, today: Day, t: Strings): { note: string; tag: string; colors: { bg: string; ink: string } } {
  const urgency = urgencyOf(item, today);
  if (urgency === 'frozen') {
    const since = item.frozenOn ?? item.addedOn;
    return { note: t.since(since), tag: frozenFor(item, today, t), colors: tags.frozen };
  }
  const left = daysLeft(item, today) ?? 0;
  if (urgency === 'past') {
    const unsafe = item.dateType === 'useBy';
    const date = item.eatBy ?? today;
    return {
      note: item.basis === 'opened' && item.openedOn ? t.noteOpened(daysBetween(item.openedOn, today)) : item.basis === 'limit' || item.basis === 'estimate' ? t.noteEstimate(item.addedOn) : unsafe ? t.noteUseBy(date) : t.noteBestBefore(date),
      tag: unsafe ? t.dontEat : t.checkIt,
      colors: unsafe ? tags.past : tags.soon,
    };
  }
  return { note: noteOf(item, today, t), tag: left === 0 ? t.today : left === 1 ? t.tomorrow : t.span(left), colors: tags[urgency] };
}

function noteOf(item: Item, today: Day, t: Strings): string {
  if (item.recheckOn) return t.noteChecked;
  if (item.basis === 'opened' && item.openedOn) return t.noteOpened(daysBetween(item.openedOn, today));
  if (item.basis === 'package') return t.notePackage;
  if (item.basis === 'manual') return t.noteManual;
  return t.noteEstimate(item.addedOn);
}

/** Pieces and weight: "3 sztuki", "500 g" or "2 × 500 g"; null when there is nothing to say. */
export function amountOf(item: Item, t: Strings): string | null {
  if (item.grams) return item.quantity > 1 ? `${item.quantity}\u00a0× ${t.grams(item.grams)}` : t.grams(item.grams);
  return item.quantity > 1 ? t.pieces(item.quantity) : null;
}

/** The amount, when known, followed by the note. */
export function withAmount(item: Item, note: string, t: Strings): string {
  const amount = amountOf(item, t);
  return amount ? `${amount}, ${note}` : note;
}

export function frozenFor(item: Item, today: Day, t: Strings): string {
  const days = Math.max(0, daysBetween(item.frozenOn ?? item.addedOn, today));
  return days === 0 ? t.today : t.span(days);
}
