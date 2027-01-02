import { useEffect } from 'react';
import { AppState } from 'react-native';
import { canShare } from '@/services/home-server';
import { syncHousehold } from '@/state/household';
import { useStore } from '@/state/store';

/** How often to look for changes from the others while the app is on the screen. */
const EVERY = 15_000;
/** Lets a few quick changes go out together. */
const SETTLE = 1_000;

/** Keeps the shared fridge up to date while the app is open. Does nothing for a fridge that is not shared. */
export function useHouseholdSync() {
  const id = useStore((s) => s.data.home?.id);
  const items = useStore((s) => s.data.items);
  const log = useStore((s) => s.data.log);

  useEffect(() => {
    if (!id || !canShare) return;
    const look = () => {
      if (AppState.currentState !== 'background') void syncHousehold();
    };
    const timer = setInterval(look, EVERY);
    const sub = AppState.addEventListener('change', (s) => (s === 'active' ? look() : undefined));
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, [id]);

  useEffect(() => {
    if (!id || !canShare) return;
    const timer = setTimeout(() => void syncHousehold(), SETTLE);
    return () => clearTimeout(timer);
  }, [id, items, log]);
}
