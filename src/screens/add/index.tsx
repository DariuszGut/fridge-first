import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, RoundButton, Stepper } from '@/components/buttons';
import { Icon } from '@/components/icon';
import { Photo } from '@/components/photo';
import { Press } from '@/components/press';
import { Row } from '@/components/rows';
import { BackButton, Screen } from '@/components/screen';
import { SearchField } from '@/components/search-field';
import { Text } from '@/components/text';
import { CUSTOM_DAYS, POPULAR, productById, PRODUCTS, type Product } from '@/data/catalog';
import { recentProducts } from '@/domain/inventory';
import { matchRank, normalize } from '@/domain/search';
import type { Photo as PhotoValue, Place } from '@/domain/types';
import { nameOf, useLanguage, useStrings } from '@/hooks/use-strings';
import { useToday } from '@/hooks/use-today';
import { addAll, draft } from '@/state/actions';
import { useStore } from '@/state/store';
import { useTheme } from '@/theme';

const RECENT = 6;
const RESULTS = 12;

type Pick = { productId: string | null; name: string | null };
const keyOf = (p: Pick) => `${p.productId ?? ''}|${p.name ?? ''}`;

export function AddProduct({ query: first, place }: { query: string; place: Place }) {
  const theme = useTheme();
  const t = useStrings();
  const language = useLanguage();
  const today = useToday();
  const router = useRouter();
  const items = useStore((s) => s.data.items);
  const log = useStore((s) => s.data.log);
  const [query, setQuery] = useState(first);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const text = query.trim();

  const results = PRODUCTS.flatMap((p) => {
    const rank = matchRank(text, p.label[language], [...p.aliases, p.label.pl, p.label.en]);
    return text && rank !== null ? [{ p, rank }] : [];
  })
    .sort((a, b) => a.rank - b.rank || a.p.label[language].localeCompare(b.p.label[language]))
    .slice(0, RESULTS);
  const exact = results.some(({ p }) => normalize(p.label[language]) === normalize(text));
  const recent = recentProducts(items, log, RECENT);
  const popular = POPULAR.map((id) => productById(id)).filter((p): p is Product => !!p);

  const open = (p: Pick) =>
    router.push({ pathname: '/add-details', params: { ...(p.productId ? { product: p.productId } : { name: p.name ?? '' }), ...(place === 'freezer' ? { place } : {}) } });
  const photoOf = (p: Pick): PhotoValue =>
    items.find((i) => keyOf(i) === keyOf(p))?.photo ?? { kind: 'set', key: productById(p.productId)?.photos[0] ?? 'pojemnik' };
  const noteOf = (p: Pick) => {
    const product = productById(p.productId);
    const days = product ? product.fridgeDays : CUSTOM_DAYS.fridge;
    return days === null ? t.toFreezer : t.aboutDays(days);
  };
  const setCount = (p: Pick, n: number) => setCounts({ ...counts, [keyOf(p)]: Math.max(0, Math.min(99, n)) });
  const chosen = recent.filter((p) => (counts[keyOf(p)] ?? 0) > 0);
  const addChosen = () => {
    addAll(
      chosen.map((p) => ({ ...draft(p.productId, p.name, today), photo: photoOf(p), quantity: counts[keyOf(p)] })),
      t.msgAddedMany(chosen.length),
    );
    router.dismissTo('/');
  };
  const custom = () => open({ productId: null, name: text.charAt(0).toUpperCase() + text.slice(1) });

  return (
    <Screen footer={chosen.length ? <Button title={t.addMany(chosen.length)} onPress={addChosen} /> : undefined}>
      <View style={styles.top}>
        <BackButton />
        <Text variant="h3" center accessibilityRole="header" style={styles.fill}>
          {t.addTitle}
        </Text>
        <View style={styles.balance} />
      </View>
      <SearchField
        value={query}
        onChange={setQuery}
        placeholder={t.addPlaceholder}
        label={t.addPlaceholder}
        focus={!!first}
        onSubmit={() => (!text ? undefined : results[0] && results[0].rank === 0 ? open({ productId: results[0].p.id, name: null }) : custom())}
      />

      {text ? (
        <View style={[styles.list, styles.results]}>
          {results.map(({ p }) => {
            const pick = { productId: p.id, name: null };
            return (
              <Row
                key={p.id}
                photo={{ kind: 'set', key: p.photos[0] }}
                name={p.label[language]}
                note={noteOf(pick)}
                onPress={() => open(pick)}
                right={<Icon name="chevron" color={theme.muted} size={18} />}
              />
            );
          })}
          {exact ? null : (
            <Row photo={{ kind: 'set', key: 'pojemnik' }} name={t.addAsOwn(text)} onPress={custom} right={<Icon name="plus" color={theme.ink} />} />
          )}
        </View>
      ) : (
        <>
          {recent.length ? (
            <>
              <Text variant="h2" style={styles.section}>
                {t.recent}
              </Text>
              <View style={styles.list}>
                {recent.map((p) => {
                  const name = nameOf(p, language);
                  const n = counts[keyOf(p)] ?? 0;
                  return (
                    <Row
                      key={keyOf(p)}
                      photo={photoOf(p)}
                      name={name}
                      note={noteOf(p)}
                      onPress={() => open(p)}
                      right={
                        n ? (
                          <Stepper value={String(n)} label={name} less={t.less} more={t.more} onLess={() => setCount(p, n - 1)} onMore={() => setCount(p, n + 1)} />
                        ) : (
                          <RoundButton icon="plus" kind="lime" label={t.addNamed(name)} onPress={() => setCount(p, 1)} />
                        )
                      }
                    />
                  );
                })}
              </View>
            </>
          ) : null}
          <Text variant="h2" style={styles.section}>
            {t.popular}
          </Text>
          <View style={styles.grid}>
            {popular.map((p) => (
              <Press key={p.id} label={p.label[language]} onPress={() => open({ productId: p.id, name: null })} style={[styles.cell, { backgroundColor: theme.card }]}>
                <Photo photo={{ kind: 'set', key: p.photos[0] }} size={78} />
                <Text variant="tag" center numberOfLines={2}>
                  {p.label[language]}
                </Text>
              </Press>
            ))}
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  balance: { width: 48 },
  results: { marginTop: 12 },
  section: { marginTop: 22, marginBottom: 10 },
  list: { gap: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cell: { flexGrow: 1, flexBasis: '30%', borderRadius: 24, paddingHorizontal: 6, paddingTop: 10, paddingBottom: 12, alignItems: 'center', gap: 6 },
});
