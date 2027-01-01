import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/buttons';
import { SearchField } from '@/components/search-field';
import { ItemRow } from '@/components/rows';
import { BackButton, Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { productById } from '@/data/catalog';
import { byFrozenOn, byUrgency } from '@/domain/freshness';
import { matchRank } from '@/domain/search';
import type { Item } from '@/domain/types';
import { nameOf, useLanguage, useStrings } from '@/hooks/use-strings';
import { useToday } from '@/hooks/use-today';
import { useItems } from '@/state/store';
import { useTheme } from '@/theme';

export function Search() {
  const theme = useTheme();
  const t = useStrings();
  const language = useLanguage();
  const today = useToday();
  const router = useRouter();
  const items = useItems();
  const [query, setQuery] = useState('');
  const text = query.trim();
  const hits = items.filter((i) => matchRank(text, nameOf(i, language), [...(productById(i.productId)?.aliases ?? []), ...(i.note ? [i.note] : [])]) !== null);
  const groups = [
    { title: t.inFridge, items: hits.filter((i) => i.place === 'fridge').sort(byUrgency) },
    { title: t.inFreezer, items: hits.filter((i) => i.place === 'freezer').sort(byFrozenOn) },
  ].filter((g) => g.items.length);
  const open = (i: Item) => router.push({ pathname: '/item/[id]', params: { id: i.id } });

  return (
    <Screen>
      <View style={styles.top}>
        <BackButton />
        <View style={styles.fill}>
          <SearchField value={query} onChange={setQuery} placeholder={t.searchPlaceholder} label={t.search} />
        </View>
      </View>
      {groups.map((g) => (
        <View key={g.title} style={styles.group}>
          <Text variant="h2">{g.title}</Text>
          {g.items.map((i) => (
            <ItemRow key={i.id} item={i} today={today} onPress={() => open(i)} />
          ))}
        </View>
      ))}
      {!groups.length && text ? (
        <View style={styles.none}>
          <Text variant="hero" center accessibilityRole="header">
            {t.nothingFound}
          </Text>
          <Text center color={theme.muted}>
            {t.nothingFoundText}
          </Text>
          <Button icon="plus" title={t.addNamed(text)} onPress={() => router.replace({ pathname: '/add', params: { q: text } })} style={styles.add} />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  group: { marginTop: 22, gap: 8 },
  none: { marginTop: 60, gap: 8 },
  add: { marginTop: 12 },
});
