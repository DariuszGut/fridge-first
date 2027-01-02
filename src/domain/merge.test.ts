import { forServer, merge, mergeItems, sameShared, SHARED_LOG } from './merge';
import type { Item, LogEntry } from './types';

const item = (id: string, over: Partial<Item> = {}): Item => ({
  id,
  productId: 'yogurt',
  name: null,
  photo: { kind: 'set', key: 'jogurt_kubek' },
  place: 'fridge',
  spot: null,
  quantity: 4,
  grams: null,
  note: null,
  addedOn: '2027-01-01',
  openedOn: null,
  eatBy: '2027-01-09',
  basis: 'package',
  dateType: 'bestBefore',
  recheckOn: null,
  frozenOn: null,
  ...over,
});
const entry = (id: string, day = '2027-01-01'): LogEntry => ({ id, day, productId: 'yogurt', name: null, quantity: 1, outcome: 'eaten', note: null, skip: false });
const base = [item('a')];

describe('merging a shared fridge', () => {
  it('keeps products added on both phones', () => {
    expect(mergeItems(base, [...base, item('b')], [...base, item('c')]).map((i) => i.id)).toEqual(['a', 'c', 'b']);
  });
  it('joins two separate fridges', () => {
    expect(mergeItems([], [item('b')], [item('c')])).toHaveLength(2);
  });
  it('counts pieces eaten on both phones', () => {
    expect(mergeItems(base, [item('a', { quantity: 3 })], [item('a', { quantity: 2 })])[0].quantity).toBe(1);
    expect(mergeItems(base, [item('a', { quantity: 2 })], [item('a', { quantity: 2 })])).toEqual([]);
  });
  it('removes what either phone finished, but keeps pieces added meanwhile', () => {
    expect(mergeItems(base, [], base)).toEqual([]);
    expect(mergeItems(base, base, [])).toEqual([]);
    expect(mergeItems(base, [], [item('a', { quantity: 6 })])[0].quantity).toBe(2);
    expect(mergeItems(base, [item('a', { quantity: 6 })], [])[0].quantity).toBe(2);
  });
  it('combines different changes of one product', () => {
    const local = [item('a', { note: 'Bez cukru' })];
    const server = [item('a', { openedOn: '2027-01-02', eatBy: '2027-01-05', basis: 'opened' })];
    expect(mergeItems(base, local, server)[0]).toMatchObject({ note: 'Bez cukru', openedOn: '2027-01-02', eatBy: '2027-01-05' });
  });
  it('never mixes the dates of two changes', () => {
    const local = [item('a', { place: 'freezer', eatBy: null, frozenOn: '2027-01-02' })];
    const server = [item('a', { openedOn: '2027-01-02', eatBy: '2027-01-05', basis: 'opened' })];
    expect(mergeItems(base, local, server)[0]).toMatchObject({ place: 'freezer', eatBy: null, openedOn: null, basis: 'package' });
  });
  it('merges the log, its undone entries and dismissed suggestions', () => {
    const old = [entry('1'), entry('2')];
    const out = merge({ items: [], log: old }, { items: [], log: [{ ...old[0], skip: true }, entry('3', '2027-01-03')] }, { items: [], log: [...old, entry('4', '2027-01-02')] });
    expect(out.log.map((e) => [e.id, e.skip])).toEqual([['1', true], ['4', false], ['3', false]]);
  });
  it('keeps the older log on the phone without sending it', () => {
    const log = Array.from({ length: SHARED_LOG + 5 }, (_, n) => entry(`e${n}`));
    const sent = forServer({ items: [], log });
    expect(sent.log).toHaveLength(SHARED_LOG);
    const merged = merge(sent, { items: [], log }, sent);
    expect(merged.log).toHaveLength(SHARED_LOG + 5);
    expect(sameShared(forServer(merged), sent)).toBe(true);
  });
  it('ignores the order of products', () => {
    expect(sameShared({ items: [item('a'), item('b')], log: [] }, { items: [item('b'), item('a')], log: [] })).toBe(true);
  });
});
