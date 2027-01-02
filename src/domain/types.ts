import type { PhotoKey } from '@/data/photos';
import type { Day } from './dates';

/** `useBy` is about safety, `bestBefore` is about quality. */
export type DateType = 'useBy' | 'bestBefore';
export type Place = 'fridge' | 'freezer';
/** Parts of the fridge, from the top shelf down to the drawers, then the door. */
export const SPOTS = ['top', 'middle', 'bottom', 'vegetables', 'fruit', 'door'] as const;
export type Spot = (typeof SPOTS)[number];
/** Where the eat-by date came from. `limit`: no printed date, the person set how long it may stay. */
export type DateBasis = 'package' | 'opened' | 'estimate' | 'manual' | 'limit';

export type Photo = { kind: 'set'; key: PhotoKey } | { kind: 'own'; uri: string };

export type Item = {
  id: string;
  /** Catalogue id, or null for a product the person named themselves. */
  productId: string | null;
  /** Name typed by the person; null means the catalogue name in the current language. */
  name: string | null;
  photo: Photo;
  place: Place;
  /** Where in the fridge it lies; null means the usual place for this product. */
  spot: Spot | null;
  quantity: number;
  /** Weight of one piece; null when nobody entered it. */
  grams: number | null;
  /** Anything the person wants to remember, such as the brand. */
  note: string | null;
  addedOn: Day;
  openedOn: Day | null;
  /** Null in the freezer, where nothing has a due date. */
  eatBy: Day | null;
  basis: DateBasis;
  dateType: DateType;
  /** Set after "still good": the day to look at it again. */
  recheckOn: Day | null;
  frozenOn: Day | null;
};

export type Outcome = 'eaten' | 'wasted' | 'takenOut';
export type LogEntry = { id: string; day: Day; productId: string | null; name: string | null; quantity: number; outcome: Outcome; note?: string | null; /** Not wanted among the shopping suggestions. */ skip?: boolean };

export type Settings = {
  language: 'pl' | 'en' | null;
  reminder: boolean;
  /** Minutes after midnight. */
  reminderAt: number;
  view: 'list' | 'shelves' | 'stock';
};

/** The part of the data that a household has in common. */
export type Shared = { items: Item[]; log: LogEntry[] };

export type Household = {
  id: string;
  /** Who this phone is for the server: an anonymous number and the key that renews access. */
  uid: string;
  token: string;
  /** Names by `uid`. */
  members: Record<string, string>;
  /** What this phone and the server last agreed on. */
  base: Shared;
  /** The server's mark of that state; null before the first exchange. */
  version: string | null;
  /** Sent, but not confirmed yet. Its stamp tells later whether it arrived. */
  pending: { stamp: string; data: Shared } | null;
};

export type AppData = Shared & { version: 1; settings: Settings; home: Household | null };
