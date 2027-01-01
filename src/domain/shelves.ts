export type ShelfBox<T> = { value: T; x: number; width: number; height: number };
export type Fridge<T> = {
  /** Every row is one shelf, top to bottom; empty rows are empty shelves. */
  shelves: ShelfBox<T>[][];
  shelfHeight: number;
  /** Pictures cover a part of the one behind them. */
  crowded: boolean;
};

/** Up to this many products stand side by side; more of them squeeze in between the others. */
export const ROOMY = 30;
/** Up to this many products fit without making the fridge any taller. */
export const PACKED = 100;

const MIN_SHELVES = 5;
const MAX_SHELVES = 8;
const MIN_PER_SHELF = 4;
const MAX_WIDTH = 62;
const CROWDED_WIDTH = 46;
const MIN_SHELF_HEIGHT = 56;
const GAP = 4;
/** Room above the pictures for the number of days. */
const HEADROOM = 8;

/**
 * Puts products on shelves in the given order and picks their size, so that the fridge keeps its height up to
 * `PACKED` products. On a crowded shelf the earlier product stands in front, and the same strip of each one
 * behind it stays visible on its right side.
 */
export function packFridge<T>(entries: { value: T; width: number; height: number }[], space: { width: number; height: number; board: number }): Fridge<T> {
  const count = entries.length;
  const crowded = count > ROOMY;
  const fitting = Math.ceil(PACKED / MAX_SHELVES);
  const total = crowded ? Math.max(Math.min(MAX_SHELVES, Math.ceil(count / 9) + 1), Math.ceil(count / fitting), MIN_SHELVES) : MIN_SHELVES;
  const perShelf = crowded ? Math.ceil(count / total) : Math.max(MIN_PER_SHELF, Math.ceil(count / total));
  const used = Math.ceil(count / perShelf);
  const shelfHeight = Math.max(MIN_SHELF_HEIGHT, Math.floor(space.height / Math.min(total, MAX_SHELVES))) - space.board;
  const maxWidth = crowded ? CROWDED_WIDTH : Math.min(MAX_WIDTH, Math.floor(space.width / perShelf) - GAP);
  const maxHeight = shelfHeight - HEADROOM;

  const shelves: ShelfBox<T>[][] = [];
  let from = 0;
  for (let n = 0; n < used; n++) {
    const size = Math.ceil((count - from) / (used - n));
    const row = entries.slice(from, from + size).map((e) => {
      const scale = Math.min(maxWidth / e.width, maxHeight / e.height);
      return { value: e.value, width: Math.round(e.width * scale), height: Math.round(e.height * scale) };
    });
    shelves.push(place(row, space.width));
    from += size;
  }
  while (shelves.length < total) shelves.push([]);
  return { shelves, shelfHeight, crowded };
}

function place<T>(row: Omit<ShelfBox<T>, 'x'>[], width: number): ShelfBox<T>[] {
  const free = width - row.reduce((sum, b) => sum + b.width, 0);
  if (free >= 0) {
    const space = free / (row.length + 1);
    let x = 0;
    return row.map((b) => {
      x += space;
      const placed = { ...b, x: Math.round(x) };
      x += b.width;
      return placed;
    });
  }
  const first = row[0].width;
  const step = (width - first) / (row.length - 1);
  return row.map((b, n) => ({ ...b, x: Math.max(0, Math.round(first + n * step) - b.width) }));
}
