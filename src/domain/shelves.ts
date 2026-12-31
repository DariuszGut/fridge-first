export type ShelfBox<T> = { value: T; x: number; width: number; height: number };

/**
 * Packs pictures onto shelves in the given order. Every picture is scaled to fit `maxWidth` x `maxHeight`,
 * and what is left of the shelf is spread evenly between the pictures.
 */
export function packShelves<T>(
  entries: { value: T; width: number; height: number }[],
  shelf: { width: number; maxWidth: number; maxHeight: number; gap: number; perShelf: number },
): ShelfBox<T>[][] {
  const rows: { value: T; width: number; height: number }[][] = [];
  let row: { value: T; width: number; height: number }[] = [];
  let used = 0;
  for (const e of entries) {
    const scale = Math.min(shelf.maxWidth / e.width, shelf.maxHeight / e.height);
    const box = { value: e.value, width: Math.round(e.width * scale), height: Math.round(e.height * scale) };
    if (row.length && (row.length === shelf.perShelf || used + shelf.gap + box.width > shelf.width)) {
      rows.push(row);
      row = [];
      used = 0;
    }
    used += (row.length ? shelf.gap : 0) + box.width;
    row.push(box);
  }
  if (row.length) rows.push(row);
  return rows.map((boxes) => {
    const free = shelf.width - boxes.reduce((sum, b) => sum + b.width, 0);
    const space = free / (boxes.length + 1);
    let x = 0;
    return boxes.map((b) => {
      x += space;
      const placed = { ...b, x: Math.round(x) };
      x += b.width;
      return placed;
    });
  });
}
