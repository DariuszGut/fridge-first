import { addDays, daysBetween, type Day } from './dates';
import { byUrgency, dueDay, SOON_DAYS } from './freshness';
import type { Item } from './types';

export type Reminder = { day: Day; title: string; body: string };

type Words = {
  reminderTitle: (n: number) => string;
  reminderDay: (offset: number, day: Day) => string;
  and: string;
};

/** How many mornings are planned ahead. They are planned again on every change and every start. */
export const REMINDER_DAYS = 14;
const MAX_NAMES = 4;

function join(names: string[], and: string): string {
  if (names.length < 2) return names.join('');
  return `${names.slice(0, -1).join(', ')} ${and} ${names[names.length - 1]}`;
}

/**
 * One reminder for each morning that has something to eat within three days, as if nothing changed until then.
 * Mornings with nothing to eat stay silent.
 */
export function planReminders(items: Item[], firstDay: Day, words: Words, nameOf: (item: Item) => string): Reminder[] {
  const sorted = items.filter((i) => dueDay(i) !== null).sort(byUrgency);
  const out: Reminder[] = [];
  for (let n = 0; n < REMINDER_DAYS; n++) {
    const day = addDays(firstDay, n);
    const groups = new Map<number, string[]>();
    let count = 0;
    for (const item of sorted) {
      const left = daysBetween(day, dueDay(item) as Day);
      if (left < 0 || left > SOON_DAYS) continue;
      groups.set(left, [...(groups.get(left) ?? []), nameOf(item).toLowerCase()]);
      count++;
    }
    if (!count) continue;
    const body = [...groups]
      .map(([left, names]) => {
        const shown = names.length > MAX_NAMES ? [...names.slice(0, MAX_NAMES - 1), `+${names.length - MAX_NAMES + 1}`] : names;
        return `${words.reminderDay(left, addDays(day, left))}: ${join(shown, words.and)}.`;
      })
      .join(' ');
    out.push({ day, title: words.reminderTitle(count), body });
  }
  return out;
}
