import { CUSTOM_DAYS, productGroups, PRODUCTS } from '@/data/catalog';
import { PHOTOS } from '@/data/photos';
import { addDays, dayOf, daysBetween, isDay, monthGrid, spanOf } from './dates';
import { anotherPackage, dateKindOf, limitOf, setDate, setDateKind, setLimit, setOpened, setPlace, type FormState } from './form';
import { byUrgency, daysLeft, openedEatBy, urgencyOf } from './freshness';
import { addPieces, findDuplicate, freezePieces, markStillGood, openPieces, recentProducts, removePieces } from './inventory';
import { matchRank } from './search';
import { packFridge } from './shelves';
import { EMPTY_DATA, parseData } from './storage-format';
import type { Item } from './types';

const TODAY = '2026-12-31';
const item = (over: Partial<Item> = {}): Item => ({
  id: 'a',
  productId: 'milk',
  name: null,
  photo: { kind: 'set', key: 'mleko_karton' },
  place: 'fridge',
  quantity: 1,
  grams: null,
  note: null,
  addedOn: '2026-12-28',
  openedOn: null,
  eatBy: '2027-01-05',
  basis: 'package',
  dateType: 'bestBefore',
  recheckOn: null,
  frozenOn: null,
  ...over,
});

describe('dates', () => {
  it('crosses months, years, leap days and clock changes', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2);
    expect(daysBetween('2026-10-26', '2026-10-24')).toBe(-2);
  });
  it('uses the local calendar day', () => {
    expect(dayOf(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
    expect(dayOf(new Date(2026, 0, 5, 0, 0))).toBe('2026-01-05');
  });
  it('rejects impossible days', () => {
    expect(isDay('2026-02-30')).toBe(false);
    expect(isDay('2026-13-01')).toBe(false);
    expect(isDay(null)).toBe(false);
    expect(isDay(TODAY)).toBe(true);
  });
  it('starts months on Monday', () => {
    const jan = monthGrid(2027, 0);
    expect(jan[0]).toEqual([null, null, null, null, '2027-01-01', '2027-01-02', '2027-01-03']);
    expect(jan.flat().filter(Boolean)).toHaveLength(31);
  });
  it('rounds long spans down', () => {
    expect(spanOf(13)).toEqual({ unit: 'day', count: 13 });
    expect(spanOf(14)).toEqual({ unit: 'week', count: 2 });
    expect(spanOf(59)).toEqual({ unit: 'week', count: 8 });
    expect(spanOf(89)).toEqual({ unit: 'month', count: 2 });
  });
});

describe('freshness', () => {
  it.each([
    ['2026-12-30', 'past'],
    ['2026-12-31', 'today'],
    ['2027-01-03', 'soon'],
    ['2027-01-04', 'later'],
  ])('%s is %s', (eatBy, urgency) => expect(urgencyOf(item({ eatBy }), TODAY)).toBe(urgency));

  it('never gives frozen food a due date', () => {
    const frozen = item({ place: 'freezer', eatBy: null, frozenOn: '2026-01-01' });
    expect(urgencyOf(frozen, TODAY)).toBe('frozen');
    expect(daysLeft(frozen, TODAY)).toBeNull();
  });
  it('opening never pushes a date back', () => {
    expect(openedEatBy('2027-01-01', TODAY, 3)).toBe('2027-01-01');
    expect(openedEatBy('2027-02-01', TODAY, 3)).toBe('2027-01-03');
  });
  it('sorts the most urgent first', () => {
    const list = [item({ id: 'c', eatBy: '2027-02-01' }), item({ id: 'a', eatBy: '2026-12-29', recheckOn: '2027-01-02' }), item({ id: 'b', eatBy: '2027-01-01' })];
    expect([...list].sort(byUrgency).map((i) => i.id)).toEqual(['b', 'a', 'c']);
  });
});

describe('inventory', () => {
  it('eats some pieces and keeps the rest', () => {
    const { items, entry } = removePieces([item({ quantity: 4 })], 'a', 1, 'eaten', TODAY);
    expect(items[0].quantity).toBe(3);
    expect(entry).toMatchObject({ quantity: 1, outcome: 'eaten' });
    expect(removePieces(items, 'a', 99, 'wasted', TODAY).items).toEqual([]);
  });
  it('opens one of several pieces as its own entry', () => {
    const items = openPieces([item({ quantity: 3 })], 'a', 1, 'new', TODAY, 3);
    expect(items).toHaveLength(2);
    expect(items[0]).toMatchObject({ id: 'a', quantity: 2, openedOn: null, eatBy: '2027-01-05' });
    expect(items[1]).toMatchObject({ id: 'new', quantity: 1, openedOn: TODAY, eatBy: '2027-01-03', basis: 'opened' });
  });
  it('drops the date on the way into the freezer', () => {
    expect(freezePieces([item()], 'a', 1, 'new', TODAY)[0]).toMatchObject({ id: 'a', place: 'freezer', eatBy: null, frozenOn: TODAY });
  });
  it('asks again two days after "still good"', () => {
    const [checked] = markStillGood([item({ eatBy: '2026-12-29' })], 'a', TODAY);
    expect(urgencyOf(checked, TODAY)).toBe('soon');
    expect(urgencyOf(checked, '2027-01-03')).toBe('past');
  });
  it('finds only true duplicates', () => {
    const have = [item()];
    expect(findDuplicate(have, item({ id: 'b' }))?.id).toBe('a');
    expect(findDuplicate(have, item({ id: 'b', eatBy: '2027-01-06' }))).toBeUndefined();
    expect(findDuplicate(have, item({ id: 'b', openedOn: TODAY }))).toBeUndefined();
    expect(findDuplicate([item({ productId: null, name: 'Pesto' })], item({ id: 'b', productId: null, name: ' pesto ' }))?.id).toBe('a');
    expect(findDuplicate(have, item({ id: 'b', grams: 500 }))).toBeUndefined();
    expect(findDuplicate(have, item({ id: 'b', note: 'Firma A' }))).toBeUndefined();
    expect(addPieces(have, 'a', 2)[0].quantity).toBe(3);
  });
  it('lists every recent product once, newest first', () => {
    const recent = recentProducts(
      [item({ addedOn: '2026-12-20' }), item({ id: 'b', productId: 'eggs', addedOn: '2026-12-30' })],
      [{ day: '2026-12-29', productId: 'milk', name: null, quantity: 1, outcome: 'eaten' }],
      6,
    );
    expect(recent.map((r) => r.productId)).toEqual(['eggs', 'milk']);
  });
});

describe('form', () => {
  const s = { fridgeDays: 7, openedDays: 3, packaged: true, dateType: 'useBy' as const };
  const start: FormState = { item: item({ addedOn: TODAY, eatBy: '2027-01-07', basis: 'estimate' }), dateSet: false };
  it('follows opened and closed until the date is set', () => {
    const opened = setOpened(start, '2026-12-30', s);
    expect(opened.item).toMatchObject({ eatBy: '2027-01-02', basis: 'opened' });
    expect(setOpened(opened, null, s).item).toMatchObject({ eatBy: '2027-01-07', basis: 'estimate', openedOn: null });
    expect(setDate(start, '2027-01-20').item.basis).toBe('package');
    expect(setDate(opened, '2027-01-20').item.basis).toBe('manual');
  });
  it('moves both ways between fridge and freezer', () => {
    const frozen = setPlace(start, 'freezer', TODAY, s);
    expect(frozen.item).toMatchObject({ eatBy: null, frozenOn: TODAY });
    expect(setPlace(frozen, 'fridge', TODAY, s).item).toMatchObject({ eatBy: '2027-01-07', frozenOn: null });
  });
  it('lets the person set a limit when there is no printed date', () => {
    const none = setDateKind(start, 'none', s);
    expect(none.item).toMatchObject({ basis: 'limit', dateType: 'useBy', eatBy: '2027-01-07' });
    const ten = setLimit(none, 10);
    expect([limitOf(ten.item), ten.item.eatBy, dateKindOf(ten.item, s)]).toEqual([10, '2027-01-10', 'none']);
    expect(setLimit(none, 0).item.eatBy).toBe('2027-01-01');
    expect(setDateKind(ten, 'bestBefore', s).item).toMatchObject({ basis: 'package', dateType: 'bestBefore', eatBy: '2027-01-10' });
  });
  it('treats loose products as having no date until told otherwise', () => {
    const loose = { ...s, packaged: false };
    expect(dateKindOf(start.item, loose)).toBe('none');
    expect(dateKindOf(setDateKind(start, 'bestBefore', loose).item, loose)).toBe('bestBefore');
  });
  it('makes a closed second package', () => {
    expect(anotherPackage(item({ openedOn: TODAY, quantity: 3 }), 'n', '2027-02-01', TODAY)).toMatchObject({ id: 'n', quantity: 1, openedOn: null, basis: 'package' });
  });
});

describe('search', () => {
  it('ignores case, Polish letters and word order', () => {
    expect(matchRank('zol', 'Ser żółty')).toBe(1);
    expect(matchRank('SER', 'Ser żółty')).toBe(0);
    expect(matchRank('maslanka', 'Kefir', ['maślanka'])).toBe(2);
    expect(matchRank('xyz', 'Mleko')).toBeNull();
  });
});

describe('shelves', () => {
  const sizes = Object.values(PHOTOS);
  const space = { width: 314, height: 430, board: 10 };
  const fill = (count: number) => packFridge(Array.from({ length: count }, (_, n) => ({ value: n, width: sizes[n % sizes.length].width, height: sizes[n % sizes.length].height })), space);

  it.each([1, 7, 20, 29, 30])('shows %i products side by side', (count) => {
    const { shelves, crowded } = fill(count);
    expect(crowded).toBe(false);
    expect(shelves).toHaveLength(5);
    expect(shelves.flat().map((b) => b.value)).toEqual(Array.from({ length: count }, (_, n) => n));
    for (const row of shelves) {
      let end = 0;
      for (const box of row) {
        expect(box.x).toBeGreaterThanOrEqual(end);
        end = box.x + box.width;
      }
      expect(end).toBeLessThanOrEqual(space.width);
    }
  });

  it.each([31, 45, 60, 80, 100, 140])('keeps a part of each of %i products visible', (count) => {
    const { shelves, shelfHeight } = fill(count);
    expect(shelves.flat()).toHaveLength(count);
    if (count <= 100) expect(shelves.length * (shelfHeight + space.board)).toBeLessThanOrEqual(450);
    for (const row of shelves) {
      let end = 0;
      for (const box of row) {
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.height).toBeLessThan(shelfHeight);
        expect(box.x + box.width - end).toBeGreaterThanOrEqual(16);
        end = box.x + box.width;
      }
      expect(end).toBeLessThanOrEqual(space.width);
    }
  });
});

describe('saved data', () => {
  it('survives a round trip', () => {
    const data = { ...EMPTY_DATA, items: [item({ grams: 500, note: 'z targu', basis: 'limit' }), item({ id: 'f', place: 'freezer', eatBy: null, basis: 'manual', frozenOn: TODAY })] };
    expect(parseData(JSON.stringify(data))).toEqual(data);
  });
  it('skips damaged entries and keeps the rest', () => {
    const data = parseData(JSON.stringify({ items: [null, 5, { id: 'x' }, { ...item(), quantity: -3, grams: 'x', note: 7, photo: { kind: 'set', key: 'gone' } }], settings: { reminderAt: 9999 } }));
    expect(data.items).toHaveLength(1);
    expect(data.items[0]).toMatchObject({ quantity: 1, grams: null, note: null, photo: { kind: 'set', key: 'pojemnik' } });
    expect(data.settings.reminderAt).toBe(480);
    expect(() => parseData('{broken')).toThrow();
  });
});

describe('catalogue', () => {
  it('has names, photos and sensible days for every product', () => {
    for (const p of PRODUCTS) {
      expect(p.label.pl && p.label.en).toBeTruthy();
      expect(p.photos.length).toBeGreaterThan(0);
      p.photos.forEach((k) => expect(PHOTOS[k]).toBeDefined());
      if (p.fridgeDays !== null) expect(p.fridgeDays).toBeGreaterThan(0);
      if (p.fridgeDays !== null && p.openedDays !== null) expect(p.openedDays).toBeLessThanOrEqual(p.fridgeDays);
    }
    expect(CUSTOM_DAYS.opened).toBeLessThanOrEqual(CUSTOM_DAYS.fridge);
  });
});

describe('product categories', () => {
  it('shows every product in exactly one category', () => {
    const shown = productGroups('pl', 'fridge').flatMap((g) => g.products.map((p) => p.id));
    expect([...shown].sort()).toEqual(PRODUCTS.map((p) => p.id).sort());
  });

  it('puts frozen food first when filling the freezer', () => {
    expect(productGroups('pl', 'freezer')[0].id).toBe('frozen');
    expect(productGroups('pl', 'fridge')[0].id).toBe('fruit');
  });
});
