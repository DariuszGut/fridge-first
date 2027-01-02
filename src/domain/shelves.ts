import { SPOTS, type Spot } from './types';

/** The drawn fridge has a fixed size; the screen scales it to its own width. */
export const FRIDGE = { width: 350, height: 480 };

type Zone = {
  x: number;
  width: number;
  /** Where products stand, one line for every shelf, drawer or door rack. */
  lines: number[];
  /** The tallest product that fits. */
  room: number;
  /** The part of the picture to tap when choosing a place. */
  area: { x: number; y: number; width: number; height: number };
};

export const ZONES: Record<Spot, Zone> = {
  top: { x: 17, width: 201, lines: [106], room: 62, area: { x: 12, y: 18, width: 212, height: 90 } },
  middle: { x: 17, width: 201, lines: [193.5], room: 62, area: { x: 12, y: 112, width: 212, height: 83 } },
  bottom: { x: 17, width: 201, lines: [280.5], room: 62, area: { x: 12, y: 199, width: 212, height: 83 } },
  vegetables: { x: 21, width: 194, lines: [374], room: 62, area: { x: 12, y: 290, width: 212, height: 88 } },
  fruit: { x: 21, width: 194, lines: [461], room: 62, area: { x: 12, y: 382, width: 212, height: 84 } },
  door: { x: 253, width: 84, lines: [112.5, 230, 348, 465], room: 72, area: { x: 245, y: 8, width: 98, height: 462 } },
};

export type Standing<T> = {
  value: T;
  x: number;
  /** The line it stands on, from the top of the fridge. */
  bottom: number;
  width: number;
  height: number;
  /** Stands behind another row. */
  behind: boolean;
  /** One of many here: only the most important marks fit. */
  crowded: boolean;
};

const GAP = 2;
/** Products may shrink this much to stay in one row; with less room they stand in two. */
const SMALLEST = 0.78;
const TWO_ROWS = 0.84;
const RAISED = 17;
/** The back row starts this much further, so it shows between the products in front. */
const SHIFTED = 20;
/** With more products than this, the whole fridge shows only the most important marks. */
export const ROOMY = 30;

/**
 * Puts every product in its part of the fridge, in the given order. Nothing is ever left out: a full place gets
 * a second row behind the first, and then products cover a part of their neighbours.
 * The result starts with the products at the back, so drawing it in order is enough.
 */
export function arrange<T>(entries: { value: T; spot: Spot; width: number; height: number }[]): Standing<T>[] {
  const all = SPOTS.flatMap((spot) => {
    const zone = ZONES[spot];
    const here = entries.filter((e) => e.spot === spot);
    return zone.lines.flatMap((line, n) => {
      const on = here.filter((_, i) => i % zone.lines.length === n);
      const size = (e: (typeof on)[number], by: number) => {
        const scale = Math.min(1, (zone.room * (by < 1 ? 0.9 : 1)) / e.height) * by;
        return { value: e.value, width: e.width * scale, height: e.height * scale };
      };
      const free = zone.width - GAP * (on.length - 1);
      const total = on.reduce((sum, e) => sum + size(e, 1).width, 0);
      const by = Math.min(1, free / total);
      if (by >= SMALLEST) return stand(on.map((e) => size(e, by)), zone.x, zone.width, line, false, entries.length > ROOMY);
      const back = on.filter((_, i) => i % 2 === 1);
      const front = on.filter((_, i) => i % 2 === 0);
      return [
        ...stand(back.map((e) => size(e, TWO_ROWS)), zone.x + SHIFTED, zone.width - SHIFTED, line - RAISED, true, true),
        ...stand(front.map((e) => size(e, TWO_ROWS)), zone.x, zone.width, line, false, true),
      ];
    });
  });
  return [...all.filter((b) => b.behind), ...all.filter((b) => !b.behind)];
}

function stand<T>(row: { value: T; width: number; height: number }[], x: number, width: number, bottom: number, behind: boolean, crowded: boolean): Standing<T>[] {
  const free = width - row.reduce((sum, b) => sum + b.width, 0);
  const marks = { bottom, behind, crowded };
  if (free >= 0 || row.length < 2) {
    const space = Math.max(0, free) / (row.length + 1);
    let at = x;
    return row.map((b) => {
      const placed = { ...b, ...marks, x: at + space };
      at = placed.x + b.width;
      return placed;
    });
  }
  // Too many to stand apart: the same strip of each one stays visible.
  const last = row[row.length - 1].width;
  return row.map((b, n) => ({ ...b, ...marks, x: Math.min(x + (n * (width - last)) / (row.length - 1), x + width - b.width) }));
}
