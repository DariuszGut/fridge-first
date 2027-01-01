import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeOut, LinearTransition } from 'react-native-reanimated';
import { Button } from '@/components/buttons';
import { Icon } from '@/components/icon';
import { Row, SectionTitle } from '@/components/rows';
import { LargeTitle, Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { byFrozenOn } from '@/domain/freshness';
import type { Item } from '@/domain/types';
import { frozenFor, withAmount } from '@/hooks/describe';
import { nameOf, useLanguage, useStrings } from '@/hooks/use-strings';
import { useToday } from '@/hooks/use-today';
import { finish } from '@/state/actions';
import { useItems } from '@/state/store';
import { useTheme } from '@/theme';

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
      <Screen tab>
        <LargeTitle title={t.freezer} />
        <View style={styles.empty}>
          <View style={[styles.snow, { backgroundColor: theme.cold }]}>
            <Icon name="freezer" color={theme.onCold} size={44} />
          </View>
          <Text variant="h2" center>
            {t.freezerEmpty}
          </Text>
          <Text variant="sub" center>
            {t.freezerEmptyText}
          </Text>
          <Button kind="blue" icon="plus" title={t.addProduct} onPress={() => router.push('/add?place=freezer')} style={styles.addButton} />
        </View>
      </Screen>
    );
  }

  const row = (i: Item, last: boolean) => {
    const name = nameOf(i, language);
    return (
      <Animated.View key={i.id} layout={LinearTransition.duration(200)} exiting={FadeOut.duration(120)}>
        <Row
          photo={i.photo}
          cold
          name={name}
          note={withAmount(i, `${frozenFor(i, today, t)}, ${t.since(i.frozenOn ?? i.addedOn)}`, t)}
          extra={i.note}
          last={last}
          onPress={() => open(i)}
          right={<Button compact kind="soft" title={t.takenOut} label={`${name}: ${t.takenOut}`} onPress={() => takeOut(i)} />}
        />
      </Animated.View>
    );
  };
  const [first, ...rest] = items;
  return (
    <Screen tab add="freezer">
      <LargeTitle title={t.freezer} note={t.freezerCount(items.length)} />
      <SectionTitle title={t.longestHere} />
      {row(first, true)}
      {rest.length ? <SectionTitle title={t.shorterHere} /> : null}
      {rest.map((i, n) => row(i, n === rest.length - 1))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: { alignItems: 'center', gap: 8, paddingTop: 60 },
  snow: { width: 100, height: 100, borderRadius: 50, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  addButton: { marginTop: 12, paddingHorizontal: 28 },
});
