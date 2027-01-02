import { useEffect } from 'react';
import { addDays } from '@/domain/dates';
import { planReminders } from '@/domain/reminder';
import { planMorning } from '@/services/reminders';
import { useStore } from '@/state/store';
import { nameOf, useLanguage, useStrings } from './use-strings';
import { useToday } from './use-today';

/** Keeps the planned morning reminders in step with the fridge. */
export function useReminders() {
  const ready = useStore((s) => s.ready);
  const items = useStore((s) => s.data.items);
  const on = useStore((s) => s.data.settings.reminder);
  const at = useStore((s) => s.data.settings.reminderAt);
  const language = useLanguage();
  const t = useStrings();
  const today = useToday();

  useEffect(() => {
    if (!ready) return;
    // Several quick changes, such as adding a whole shopping bag, are planned once.
    const timer = setTimeout(() => {
      const now = new Date();
      const first = now.getHours() * 60 + now.getMinutes() < at ? today : addDays(today, 1);
      const plan = on ? planReminders(items, first, t, (i) => nameOf(i, language)) : [];
      planMorning(plan, at, t.reminder).catch(() => undefined);
    }, 800);
    return () => clearTimeout(timer);
  }, [ready, items, on, at, language, t, today]);
}
