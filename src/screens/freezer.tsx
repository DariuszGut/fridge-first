import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeOut, LinearTransition } from 'react-native-reanimated';
import { Button, RoundButton } from '@/components/buttons';
import { Glow } from '@/components/glow';
import { Icon } from '@/components/icon';
import { Photo } from '@/components/photo';
import { Press } from '@/components/press';
import { Row, Tag } from '@/components/rows';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { byFrozenOn } from '@/domain/freshness';
import type { Item } from '@/domain/types';
import { frozenFor } from '@/hooks/describe';
import { nameOf, useLanguage, useStrings } from '@/hooks/use-strings';
import { useToday } from '@/hooks/use-today';
import { finish } from '@/state/actions';
import { useItems } from '@/state/store';
import { brand, tags, useTheme } from '@/theme';

/** Frozen food has no due date here: only when it went in and how long it has been there. */
export function Freezer() {
  const theme = useTheme();
  const t = useStrings();
  const language = useLanguage();
  const today = useToday();
  const router = useRouter();
  const items = useItems()
    .filter((i) => i.place === 'freezer')
    .sort(byFrozenOn);
  const open = (i: Item) => router.push({ pathname: '/item/[id]', params: { id: i.id } });
  // With several pieces the person first chooses how many.
  const takeOut = (i: Item) => (i.quantity > 1 ? open(i) : finish(i, 1, 'takenOut', today, nameOf(i, language), t));

  if (!items.length) {
    return (
      <Screen bar>
        <View style={styles.empty}>
          <View style={[styles.snow, { backgroundColor: theme.cold }]}>
            <Icon name="freezer" color={theme.onCold} size={56} stroke={1.6} />
          </View>
          <Text variant="h1" center>
            {t.freezerEmpty}
          </Text>
          <Text center color={theme.muted}>
            {t.freezerEmptyText}
          </Text>
          <Button kind="blue" icon="plus" title={t.addProduct} onPress={() => router.push('/add?place=freezer')} style={styles.addButton} />
        </View>
      </Screen>
    );
  }

  const [first, ...rest] = items;
  const name = nameOf(first, language);
  const since = t.since(first.frozenOn ?? first.addedOn);
  return (
    <Screen bar>
      <Text variant="h1" style={styles.headline}>
        {t.freezerCount(items.length)}
      </Text>
      <View style={styles.card}>
        <Glow color={brand.blueGlow} cx="82%" cy="60%" rx="80%" ry="100%" />
        <Press label={`${name}, ${t.longestHere}, ${frozenFor(first, today, t)}, ${since}`} onPress={() => open(first)} style={styles.cardPress}>
          <View style={styles.cardPhoto}>
            <Photo photo={first.photo} size={138} align="bottom right" />
          </View>
          <Tag text={t.longestHere} colors={tags.frozen} />
          <Text variant="hero" color={brand.white} numberOfLines={2} style={styles.cardName}>
            {name}
          </Text>
          <Text variant="note" color={brand.onBlueMuted}>{`${frozenFor(first, today, t)}, ${since}`}</Text>
        </Press>
        <View style={styles.cardAction}>
          <Button compact icon="check" kind="lime" title={t.takenOut} label={`${name}: ${t.takenOut}`} onPress={() => takeOut(first)} style={styles.white} />
        </View>
      </View>
      {rest.length ? (
        <Text variant="h2" style={styles.section}>
          {t.shorterHere}
        </Text>
      ) : null}
      <View style={styles.list}>
        {rest.map((i) => {
          const rowName = nameOf(i, language);
          const note = t.since(i.frozenOn ?? i.addedOn);
          return (
            <Animated.View key={i.id} layout={LinearTransition.duration(200)} exiting={FadeOut.duration(120)}>
              <Row
                photo={i.photo}
                cold
                name={rowName}
                note={i.quantity > 1 ? `${t.pieces(i.quantity)}, ${note}` : note}
                onPress={() => open(i)}
                right={
                  <>
                    <Text variant="strong">{frozenFor(i, today, t)}</Text>
                    <RoundButton icon="check" kind="soft" size={44} label={`${rowName}: ${t.takenOut}`} onPress={() => takeOut(i)} />
                  </>
                }
              />
            </Animated.View>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headline: { marginBottom: 14 },
  empty: { alignItems: 'center', gap: 10, paddingTop: 80 },
  snow: { width: 132, height: 132, borderRadius: 66, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  addButton: { marginTop: 12, alignSelf: 'stretch' },
  card: { minHeight: 200, borderRadius: 30, overflow: 'hidden', backgroundColor: brand.blue },
  cardPress: { flex: 1, padding: 18, paddingBottom: 74, alignItems: 'flex-start' },
  cardPhoto: { position: 'absolute', right: 14, bottom: 20 },
  cardName: { marginTop: 12, maxWidth: '72%' },
  cardAction: { position: 'absolute', left: 18, bottom: 18 },
  white: { backgroundColor: brand.white },
  section: { marginTop: 22, marginBottom: 10 },
  list: { gap: 8 },
});
