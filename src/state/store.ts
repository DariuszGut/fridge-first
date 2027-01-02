import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { EMPTY_DATA, parseData } from '@/domain/storage-format';
import type { AppData, Item, LogEntry, Settings } from '@/domain/types';

const KEY = 'fridge-first/data';
const LOG_LIMIT = 1000;

export type Toast = { id: number; text: string; undo: Pick<AppData, 'items' | 'log'> | null };
type Problem = 'saveFailed' | 'dataRecovered';
type State = { ready: boolean; data: AppData; toast: Toast | null; problem: Problem | null };

let state: State = { ready: false, data: EMPTY_DATA, toast: null, problem: null };
const listeners = new Set<() => void>();

function set(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

let saving = false;
let dirty = false;

/** Writes the newest data; changes made during a write are saved right after it. */
async function save() {
  dirty = true;
  if (saving) return;
  saving = true;
  try {
    while (dirty) {
      dirty = false;
      await AsyncStorage.setItem(KEY, JSON.stringify(state.data));
    }
    if (state.problem === 'saveFailed') set({ problem: null });
  } catch {
    set({ problem: 'saveFailed' });
  } finally {
    saving = false;
  }
}

export async function load(): Promise<void> {
  let raw: string | null = null;
  try {
    raw = await AsyncStorage.getItem(KEY);
    set({ ready: true, data: raw ? parseData(raw) : EMPTY_DATA });
  } catch {
    // Keep the unreadable text, so nothing is lost for good when the next change is saved.
    if (raw) await AsyncStorage.setItem(`${KEY}/unreadable`, raw).catch(() => undefined);
    set({ ready: true, data: EMPTY_DATA, problem: 'dataRecovered' });
  }
}

let toastId = 0;

/** Changes products and, with `text`, shows a message that can take the change back. */
export function change(next: { items: Item[]; entry?: LogEntry | null; log?: LogEntry[] }, text?: string): void {
  const before = { items: state.data.items, log: state.data.log };
  const kept = next.log ?? before.log;
  const log = next.entry ? [...kept, next.entry].slice(-LOG_LIMIT) : kept;
  set({
    data: { ...state.data, items: next.items, log },
    toast: text ? { id: ++toastId, text, undo: before } : null,
  });
  void save();
}

export function undo(): void {
  if (!state.toast?.undo) return;
  set({ data: { ...state.data, ...state.toast.undo }, toast: null });
  void save();
}

export function dismissToast(): void {
  if (state.toast) set({ toast: null });
}

export function hideToast(id: number): void {
  if (state.toast?.id === id) set({ toast: null });
}

export function hideProblem(): void {
  set({ problem: null });
}

export function changeSettings(next: Partial<Settings>): void {
  set({ data: { ...state.data, settings: { ...state.data.settings, ...next } } });
  void save();
}

export const getData = (): AppData => state.data;

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** `select` must return a value that already lives in the state, not a new object. */
export function useStore<T>(select: (s: State) => T): T {
  return useSyncExternalStore(subscribe, () => select(state), () => select(state));
}

export const useItems = () => useStore((s) => s.data.items);
export const useSettings = () => useStore((s) => s.data.settings);
