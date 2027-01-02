import { PHOTOS } from '@/data/photos';
import { isDay } from './dates';
import { MAX_GRAMS, MAX_NOTE } from './form';
import { SPOTS, type AppData, type Item, type Household, type LogEntry, type Settings, type Shared } from './types';

export const DEFAULT_SETTINGS: Settings = { language: null, reminder: false, reminderAt: 8 * 60, view: 'list' };
export const EMPTY_DATA: AppData = { version: 1, items: [], log: [], settings: DEFAULT_SETTINGS, home: null };

const oneOf = <T extends string>(value: unknown, options: readonly T[], fallback: T): T =>
  options.includes(value as T) ? (value as T) : fallback;
const text = (value: unknown): string | null => (typeof value === 'string' && value.trim() ? value : null);
const day = (value: unknown) => (isDay(value) ? value : null);
const record = (value: unknown): Record<string, unknown> => (value && typeof value === 'object' ? (value as Record<string, unknown>) : {});

function readItem(value: unknown): Item | null {
  const r = record(value);
  const id = text(r.id);
  const addedOn = day(r.addedOn);
  const productId = text(r.productId);
  const name = text(r.name);
  if (!id || !addedOn || (!productId && !name)) return null;
  const place = oneOf(r.place, ['fridge', 'freezer'] as const, 'fridge');
  const p = record(r.photo);
  const own = p.kind === 'own' ? text(p.uri) : null;
  const key = typeof p.key === 'string' && p.key in PHOTOS ? (p.key as keyof typeof PHOTOS) : 'pojemnik';
  return {
    id,
    productId,
    name,
    photo: own ? { kind: 'own', uri: own } : { kind: 'set', key },
    place,
    spot: SPOTS.find((s) => s === r.spot) ?? null,
    quantity: typeof r.quantity === 'number' && r.quantity >= 1 ? Math.min(99, Math.floor(r.quantity)) : 1,
    grams: typeof r.grams === 'number' && r.grams >= 1 ? Math.min(MAX_GRAMS, Math.floor(r.grams)) : null,
    note: text(r.note)?.trim().slice(0, MAX_NOTE) ?? null,
    addedOn,
    openedOn: day(r.openedOn),
    eatBy: place === 'freezer' ? null : (day(r.eatBy) ?? addedOn),
    basis: oneOf(r.basis, ['package', 'opened', 'estimate', 'manual', 'limit'] as const, 'manual'),
    dateType: oneOf(r.dateType, ['useBy', 'bestBefore'] as const, 'useBy'),
    recheckOn: place === 'freezer' ? null : day(r.recheckOn),
    frozenOn: place === 'freezer' ? (day(r.frozenOn) ?? addedOn) : null,
  };
}

function readLog(value: unknown, index: number): LogEntry | null {
  const r = record(value);
  const on = day(r.day);
  if (!on) return null;
  return {
    // Entries saved by the first versions had no id.
    id: text(r.id) ?? `old-${index}-${on}`,
    day: on,
    productId: text(r.productId),
    name: text(r.name),
    quantity: typeof r.quantity === 'number' ? r.quantity : 1,
    outcome: oneOf(r.outcome, ['eaten', 'wasted', 'takenOut'] as const, 'eaten'),
    note: text(r.note)?.trim().slice(0, MAX_NOTE) ?? null,
    skip: r.skip === true,
  };
}

const list = <T>(value: unknown, read: (v: unknown, index: number) => T | null): T[] =>
  Array.isArray(value) ? value.map(read).filter((x): x is T => x !== null) : [];

export function readShared(value: unknown): Shared {
  const r = record(value);
  return { items: list(r.items, readItem), log: list(r.log, readLog) };
}

function readHome(value: unknown): Household | null {
  const r = record(value);
  const id = text(r.id);
  const uid = text(r.uid);
  const token = text(r.token);
  if (!id || !uid || !token) return null;
  const p = record(r.pending);
  const stamp = text(p.stamp);
  return { id, uid, token, members: readMembers(r.members), base: readShared(r.base), version: text(r.version), pending: stamp ? { stamp, data: readShared(p.data) } : null };
}

export function readMembers(value: unknown): Record<string, string> {
  return Object.fromEntries(Object.entries(record(value)).filter((e): e is [string, string] => typeof e[1] === 'string'));
}

/**
 * Reads saved data without trusting it: one damaged entry is skipped instead of losing the whole fridge.
 * Throws only when the text is not JSON at all.
 */
export function parseData(json: string): AppData {
  const root = record(JSON.parse(json));
  const s = record(root.settings);
  return {
    version: 1,
    ...readShared(root),
    settings: {
      language: s.language === 'pl' || s.language === 'en' ? s.language : null,
      reminder: s.reminder === true,
      reminderAt:
        typeof s.reminderAt === 'number' && s.reminderAt >= 0 && s.reminderAt < 1440 ? Math.floor(s.reminderAt) : DEFAULT_SETTINGS.reminderAt,
      view: oneOf(s.view, ['list', 'shelves', 'stock'] as const, 'list'),
    },
    home: readHome(root.home),
  };
}
