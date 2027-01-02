import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeOut, LinearTransition } from 'react-native-reanimated';
import { Button, Segments } from '@/components/buttons';
import { ItemRow, Row, SectionTitle } from '@/components/rows';
import { LargeTitle, Screen } from '@/components/screen';
import type { Day } from '@/domain/dates';
import { byUrgency, daysLeft, urgencyOf } from '@/domain/freshness';
import { ranOut } from '@/domain/run-out';
import { stockOf } from '@/domain/stock';
import type { Item } from '@/domain/types';
import { describe, withAmount } from '@/hooks/describe';
import { nameOf, useLanguage, useStrings } from '@/hooks/use-strings';
import { useToday } from '@/hooks/use-today';
import { finish, stillGood } from '@/state/actions';
import { changeSettings, useItems, useSettings, useStore } from '@/state/store';
import { useTheme } from '@/theme';
import { EmptyFridge } from './empty';
import { RunOut } from './run-out';
import { Stock } from './stock';
import { byPlace, PickedCard, Shelves, useShelfPick } from './shelves';

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function Home() {
  const t = useStrings();
  const today = useToday();
  const { view } = useSettings();
  const language = useLanguage();
  const all = useItems();
  const log = useStore((s) => s.data.log);
  const items = all
    .filter((i) => i.place === 'fridge')
    .sort(byUrgency);
  const standing = byPlace(items);
  const pick = useShelfPick(standing, today);
  const gone = view === 'stock' ? ranOut(all, log, today) : [];
  // With an empty fridge the freezer and the shopping suggestions are still worth a look in the shop.
  if (!items.length && !(view === 'stock' && (all.length || gone.length))) return <EmptyFridge />;

  const stock = view === 'stock' ? stockOf(all, (i) => nameOf(i, language), language) : null;
  const past = items.filter((i) => urgencyOf(i, today) === 'past').length;
  const now = items.filter((i) => urgencyOf(i, today) === 'today').length;
  return (
    <Screen
      tab
      // The round button would cover the amounts in the plain overview.
      add={stock ? undefined : 'fridge'}
      card={view === 'shelves' ? pick.chosen ? <PickedCard item={pick.chosen} today={today} onStep={items.length > 1 ? pick.step : undefined} /> : null : undefined}
    >
      <LargeTitle title={t.fridge} note={stock ? t.stockCount(stock.reduce((n, g) => n + g.lines.length, 0)) : past ? t.headlinePast(past) : now ? t.headlineToday(now) : t.headlineCalm} />
      <Segments
        value={view}
        onChange={(v) => changeSettings({ view: v })}
        options={[
          { value: 'list', label: t.listView },
          { value: 'shelves', label: t.shelfView },
          { value: 'stock', label: t.stockView },
        ]}
      />
      {stock ? (
        <>
          <RunOut products={gone} today={today} />
          <Stock groups={stock} today={today} />
        </>
      ) : view === 'shelves' ? <Shelves items={standing} today={today} pick={pick} /> : <List items={items} today={today} />}
    </Screen>
  );
}

function List({ items, today }: { items: Item[]; today: Day }) {
  const t = useStrings();
  const router = useRouter();
  const open = (i: Item) => router.push({ pathname: '/item/[id]', params: { id: i.id } });
  const of = (u: string) => items.filter((i) => urgencyOf(i, today) === u);
  const past = of('past');
  const now = of('today');
  const rest = items.filter((i) => (daysLeft(i, today) ?? 0) > 0);
  const calm = !past.length && !now.length;
  const sections = [
    { title: capital(t.relPast), items: past, row: (i: Item, last: boolean) => <PastRow item={i} today={today} last={last} onOpen={() => open(i)} /> },
    { title: t.forToday, items: now, row: (i: Item, last: boolean) => <TodayRow item={i} today={today} last={last} onOpen={() => open(i)} /> },
    { title: t.nextUp, items: calm ? rest.slice(0, 1) : [], row: (i: Item, last: boolean) => <ItemRow item={i} today={today} last={last} onPress={() => open(i)} /> },
    { title: t.later, items: calm ? rest.slice(1) : rest, row: (i: Item, last: boolean) => <ItemRow item={i} today={today} last={last} onPress={() => open(i)} /> },
  ];

  return sections.map((s) =>
    s.items.length ? (
      <View key={s.title}>
        <SectionTitle title={s.title} />
        {s.items.map((i, n) => (
          <Animated.View key={i.id} layout={LinearTransition.duration(200)} exiting={FadeOut.duration(120)}>
            {s.row(i, n === s.items.length - 1)}
          </Animated.View>
        ))}
      </View>
    ) : null,
  );
}

function TodayRow({ item, today, last, onOpen }: { item: Item; today: Day; last: boolean; onOpen: () => void }) {
  const t = useStrings();
  const name = nameOf(item, useLanguage());
  const { note } = describe(item, today, t);
  return (
    <Row
      photo={item.photo}
      over={capital(t.eatToday)}
      name={name}
      note={withAmount(item, note, t)}
      extra={item.note}
      last={last}
      onPress={onOpen}
      right={<Button compact kind="soft" title={t.eaten} label={`${name}: ${t.eaten}`} onPress={() => (item.quantity > 1 ? onOpen() : finish(item, 1, 'eaten', today, name, t))} />}
    />
  );
}

/** After a "use by" date the only offer is to throw it away; after "best before" the person decides. */
function PastRow({ item, today, last, onOpen }: { item: Item; today: Day; last: boolean; onOpen: () => void }) {
  const theme = useTheme();
  const t = useStrings();
  const name = nameOf(item, useLanguage());
  const unsafe = item.dateType === 'useBy';
  const wasted = <Button compact kind={unsafe ? 'strong' : 'soft'} title={t.wasted} label={`${name}: ${t.wasted}`} onPress={() => finish(item, item.quantity, 'wasted', today, name, t)} />;
  return (
    <View>
      <ItemRow item={item} today={today} last onPress={onOpen} />
      <View style={styles.actions}>
        {unsafe ? null : <Button compact kind="soft" title={t.stillGood} label={`${name}: ${t.stillGood}`} onPress={() => stillGood(item, today, t)} />}
        {wasted}
      </View>
      {last ? null : <View style={[styles.line, { backgroundColor: theme.line }]} />}
    </View>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: 8, paddingLeft: 72, paddingBottom: 12 },
  line: { height: StyleSheet.hairlineWidth, marginLeft: 72 },
});
