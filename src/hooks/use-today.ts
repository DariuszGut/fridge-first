import { useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import { dayOf, type Day } from '@/domain/dates';

/** Today's date; screens update by themselves after midnight and when the app comes back. */
function subscribe(listener: () => void) {
  const timer = setInterval(listener, 30_000);
  const sub = AppState.addEventListener('change', listener);
  return () => {
    clearInterval(timer);
    sub.remove();
  };
}

const now = () => dayOf(new Date());

export function useToday(): Day {
  return useSyncExternalStore(subscribe, now, now);
}
