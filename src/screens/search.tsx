import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/buttons';
import { SearchField } from '@/components/search-field';
import { ItemRow, SectionTitle } from '@/components/rows';
import { LargeTitle, Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { productById } from '@/data/catalog';
import { byFrozenOn, byUrgency } from '@/domain/freshness';
import { matchRank } from '@/domain/search';
import type { Item } from '@/domain/types';
import { nameOf, useLanguage, useStrings } from '@/hooks/use-strings';
import { useToday } from '@/hooks/use-today';
import { useItems } from '@/state/store';

export function Search() {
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
    <Screen tab add="fridge">
      <LargeTitle title={t.searchTab} />
      <SearchField value={query} onChange={setQuery} placeholder={t.searchPlaceholder} label={t.search} />
      {groups.map((g) => (
        <View key={g.title}>
          <SectionTitle title={g.title} />
          {g.items.map((i, n) => (
            <ItemRow key={i.id} where item={i} today={today} last={n === g.items.length - 1} onPress={() => open(i)} />
          ))}
        </View>
      ))}
      {!groups.length && text ? (
        <View style={styles.none}>
          <Text variant="h2" center>
            {t.nothingFound}
          </Text>
          <Text variant="sub" center>
            {t.nothingFoundText}
          </Text>
          <Button icon="plus" title={t.addNamed(text)} onPress={() => router.push({ pathname: '/add', params: { q: text } })} style={styles.add} />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  none: { marginTop: 60, gap: 8 },
  add: { marginTop: 12 },
});
