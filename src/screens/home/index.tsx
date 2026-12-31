import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeOut, LinearTransition } from 'react-native-reanimated';
import { Button, RoundButton } from '@/components/buttons';
import { Glow } from '@/components/glow';
import { Icon } from '@/components/icon';
import { Photo } from '@/components/photo';
import { Press } from '@/components/press';
import { ItemRow, PhotoTile, Tag } from '@/components/rows';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import type { Day } from '@/domain/dates';
import { byUrgency, daysLeft, urgencyOf } from '@/domain/freshness';
import type { Item } from '@/domain/types';
import { describe } from '@/hooks/describe';
import { nameOf, useLanguage, useStrings } from '@/hooks/use-strings';
import { useToday } from '@/hooks/use-today';
import type { Strings } from '@/i18n/strings';
import { finish, stillGood } from '@/state/actions';
import { changeSettings, useItems, useSettings } from '@/state/store';
import { brand, GUTTER, tags, useTheme } from '@/theme';
import { EmptyFridge } from './empty';
import { Shelves } from './shelves';

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function Home() {
  const t = useStrings();
  const today = useToday();
  const { view } = useSettings();
  const items = useItems()
    .filter((i) => i.place === 'fridge')
    .sort(byUrgency);
  if (!items.length) return <EmptyFridge />;

  const past = items.filter((i) => urgencyOf(i, today) === 'past');
  const now = items.filter((i) => urgencyOf(i, today) === 'today');
  const headline = past.length ? t.headlinePast(past.length) : now.length ? t.headlineToday(now.length) : t.headlineCalm;

  return (
    <Screen bar>
      <View style={styles.top}>
        <Text variant="strong" style={styles.fill}>
          {capital(t.fullDate(today))}
        </Text>
        <ViewSwitch view={view} t={t} />
      </View>
      <Text variant="h1" style={styles.headline}>
        {headline}
      </Text>
      {view === 'shelves' ? <Shelves items={items} today={today} /> : <List items={items} today={today} />}
    </Screen>
  );
}

function ViewSwitch({ view, t }: { view: 'list' | 'shelves'; t: Strings }) {
  const theme = useTheme();
  const router = useRouter();
  return (
    <View style={styles.tools}>
      <RoundButton icon="search" label={t.search} onPress={() => router.push('/search')} />
      <View style={[styles.switch, { backgroundColor: theme.card }]} accessibilityRole="radiogroup">
        {(['list', 'shelves'] as const).map((v) => (
          <Press
            key={v}
            label={v === 'list' ? t.listView : t.shelfView}
            accessibilityRole="radio"
            accessibilityState={{ checked: v === view }}
            onPress={() => changeSettings({ view: v })}
            style={[styles.switchSide, v === view ? { backgroundColor: theme.strong } : null]}
          >
            <Icon name={v} color={v === view ? theme.onStrong : theme.ink} />
          </Press>
        ))}
      </View>
    </View>
  );
}

function List({ items, today }: { items: Item[]; today: Day }) {
  const t = useStrings();
  const router = useRouter();
  const open = (i: Item) => router.push({ pathname: '/item/[id]', params: { id: i.id } });
  const of = (u: string) => items.filter((i) => urgencyOf(i, today) === u);
  const past = of('past');
  const now = of('today');
  const calm = !past.length && !now.length;
  const rest = items.filter((i) => (daysLeft(i, today) ?? 0) > 0);
  const later = calm ? rest.slice(1) : rest;

  return (
    <>
      {past.length ? (
        <View style={styles.list}>
          {past.map((i) => (
            <Animated.View key={i.id} layout={LinearTransition.duration(200)} exiting={FadeOut.duration(120)}>
              <PastCard item={i} today={today} onOpen={() => open(i)} />
            </Animated.View>
          ))}
        </View>
      ) : null}
      {past.length && now.length ? <Text variant="h2" style={styles.section}>{t.forToday}</Text> : null}
      {past.length ? (
        <View style={styles.list}>
          {now.map((i) => (
            <ItemRow key={i.id} item={i} today={today} onPress={() => open(i)} />
          ))}
        </View>
      ) : now.length ? (
        <TodayCards items={now} today={today} onOpen={open} />
      ) : null}
      {calm && rest[0] ? <NextCard item={rest[0]} today={today} onOpen={() => open(rest[0])} /> : null}
      {later.length ? (
        <Text variant="h2" style={styles.section}>
          {t.later}
        </Text>
      ) : null}
      <View style={styles.list}>
        {later.map((i) => (
          <Animated.View key={i.id} layout={LinearTransition.duration(200)} exiting={FadeOut.duration(120)}>
            <ItemRow item={i} today={today} onPress={() => open(i)} />
          </Animated.View>
        ))}
      </View>
    </>
  );
}

function TodayCards({ items, today, onOpen }: { items: Item[]; today: Day; onOpen: (i: Item) => void }) {
  const t = useStrings();
  const language = useLanguage();
  const cards = items.map((item) => {
    const name = nameOf(item, language);
    const { note } = describe(item, today, t);
    return (
      <View key={item.id} style={[styles.card, items.length > 1 ? styles.cardOfMany : null, { backgroundColor: brand.green }]}>
        <Glow color={brand.greenGlow} cx="82%" cy="60%" rx="80%" ry="100%" />
        <Press label={`${name}, ${t.eatToday}, ${note}`} onPress={() => onOpen(item)} style={styles.cardPress}>
          <View style={styles.cardPhoto}>
            <Photo photo={item.photo} size={132} align="bottom right" />
          </View>
          <View style={styles.cardWords}>
            <Tag text={t.eatToday} colors={tags.lime} />
            <Text variant="hero" color={brand.white} numberOfLines={2} style={styles.cardName}>
              {name}
            </Text>
            <Text variant="note" color={brand.onGreenMuted}>
              {item.quantity > 1 ? `${t.pieces(item.quantity)}, ${note}` : note}
            </Text>
          </View>
        </Press>
        <View style={styles.cardAction}>
          <Button compact icon="check" title={t.eaten} label={`${name}: ${t.eaten}`} onPress={() => (item.quantity > 1 ? onOpen(item) : finish(item, 1, 'eaten', today, name, t))} style={styles.white} kind="lime" />
        </View>
      </View>
    );
  });
  if (cards.length === 1) return cards[0];
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.strip} contentContainerStyle={styles.stripInside}>
      {cards}
    </ScrollView>
  );
}

function NextCard({ item, today, onOpen }: { item: Item; today: Day; onOpen: () => void }) {
  const t = useStrings();
  const language = useLanguage();
  const name = nameOf(item, language);
  const { tag } = describe(item, today, t);
  return (
    <Press label={`${name}, ${t.nextUp}, ${tag}`} onPress={onOpen} style={[styles.card, { backgroundColor: brand.lime }]}>
      <View style={styles.cardPhoto}>
        <Photo photo={item.photo} size={150} align="bottom right" />
      </View>
      <View style={[styles.cardWords, styles.cardPress]}>
        <Tag text={t.nextUp} colors={{ bg: brand.ink, ink: brand.white }} />
        <Text variant="hero" color={brand.ink} numberOfLines={2} style={styles.cardName}>
          {name}
        </Text>
        <Text color={brand.ink}>{tag}</Text>
      </View>
    </Press>
  );
}

function PastCard({ item, today, onOpen }: { item: Item; today: Day; onOpen: () => void }) {
  const theme = useTheme();
  const t = useStrings();
  const language = useLanguage();
  const name = nameOf(item, language);
  const { note, tag, colors } = describe(item, today, t);
  return (
    <View style={[styles.past, { backgroundColor: theme.card }]}>
      <Press label={`${name}, ${tag}, ${note}`} onPress={onOpen} style={styles.pastTop}>
        <PhotoTile photo={item.photo} />
        <View style={styles.fill}>
          <Text variant="h3">{name}</Text>
          <Text variant="note">{item.quantity > 1 ? `${t.pieces(item.quantity)}, ${note}` : note}</Text>
        </View>
        <Tag text={tag} colors={colors} />
      </Press>
      <View style={styles.actions}>
        <Button
          title={t.wasted}
          label={`${name}: ${t.wasted}`}
          compact
          kind={item.dateType === 'useBy' ? 'strong' : 'soft'}
          onPress={() => finish(item, item.quantity, 'wasted', today, name, t)}
          style={styles.action}
        />
        {item.dateType === 'bestBefore' ? (
          <Button title={t.stillGood} label={`${name}: ${t.stillGood}`} compact onPress={() => stillGood(item, today, t)} style={styles.action} />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tools: { flexDirection: 'row', gap: 8 },
  switch: { flexDirection: 'row', padding: 3, borderRadius: 25 },
  switchSide: { width: 46, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  headline: { marginTop: 8, marginBottom: 14 },
  list: { gap: 8 },
  section: { marginTop: 22, marginBottom: 10 },
  strip: { marginHorizontal: -GUTTER },
  stripInside: { paddingHorizontal: GUTTER, gap: 10 },
  card: { minHeight: 200, borderRadius: 30, overflow: 'hidden' },
  cardOfMany: { width: 296 },
  cardPress: { flex: 1, padding: 18 },
  cardPhoto: { position: 'absolute', right: 14, bottom: 20 },
  cardWords: { alignItems: 'flex-start', paddingBottom: 56 },
  cardName: { marginTop: 12, maxWidth: '72%' },
  cardAction: { position: 'absolute', left: 18, bottom: 18 },
  white: { backgroundColor: brand.white },
  past: { padding: 12, borderRadius: 28, gap: 12 },
  pastTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  actions: { flexDirection: 'row', gap: 8 },
  action: { flex: 1 },
});
