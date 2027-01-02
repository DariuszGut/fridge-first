import { plPlural, STRINGS } from '@/i18n/strings';
import { planReminders, REMINDER_DAYS } from './reminder';
import type { Item } from './types';

const item = (id: string, eatBy: string | null, over: Partial<Item> = {}): Item => ({
  id,
  productId: null,
  name: id,
  photo: { kind: 'set', key: 'pojemnik' },
  place: eatBy ? 'fridge' : 'freezer',
  spot: null,
  quantity: 1,
  grams: null,
  note: null,
  addedOn: '2026-12-30',
  openedOn: null,
  eatBy,
  basis: 'package',
  dateType: 'bestBefore',
  recheckOn: null,
  frozenOn: null,
  ...over,
});
const plan = (items: Item[]) => planReminders(items, '2026-12-31', STRINGS.pl, (i) => i.name ?? '');

it('groups food by day and names the days', () => {
  const [first] = plan([item('Szynka', '2026-12-31'), item('Ser', '2026-12-31'), item('Szpinak', '2027-01-01'), item('Jogurt', '2027-01-03')]);
  expect(first).toEqual({
    day: '2026-12-31',
    title: '4 produkty do zjedzenia',
    body: 'Dziś: ser i szynka. Jutro: szpinak. W niedzielę: jogurt.',
  });
});

it('stays silent on mornings with nothing to eat', () => {
  expect(plan([])).toEqual([]);
  expect(plan([item('Lody', null)])).toEqual([]);
  expect(plan([item('Stare', '2026-12-01')])).toEqual([]);
  expect(plan([item('Ser', '2027-01-06')]).map((r) => r.day)).toEqual(['2027-01-03', '2027-01-04', '2027-01-05', '2027-01-06']);
  expect(plan([item('Dżem', '2027-06-01')])).toEqual([]);
  expect(REMINDER_DAYS).toBe(14);
});

it('shortens long lists', () => {
  const [first] = plan(['A', 'B', 'C', 'D', 'E', 'F'].map((n) => item(n, '2026-12-31')));
  expect(first.body).toBe('Dziś: a, b, c i +3.');
});

it('uses the right Polish plural', () => {
  const word = (n: number) => plPlural(n, 'sztuka', 'sztuki', 'sztuk');
  expect([1, 2, 4, 5, 12, 14, 21, 22, 25, 112].map(word)).toEqual(['sztuka', 'sztuki', 'sztuki', 'sztuk', 'sztuk', 'sztuk', 'sztuk', 'sztuki', 'sztuk', 'sztuk']);
});
