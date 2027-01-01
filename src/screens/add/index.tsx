import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, RoundButton, Stepper } from '@/components/buttons';
import { Icon } from '@/components/icon';
import { Row, SectionTitle } from '@/components/rows';
import { Screen } from '@/components/screen';
import { SearchField } from '@/components/search-field';
import { CUSTOM_DAYS, productById, PRODUCTS } from '@/data/catalog';
import { recentProducts } from '@/domain/inventory';
import { matchRank, normalize } from '@/domain/search';
import type { Photo as PhotoValue, Place } from '@/domain/types';
import { nameOf, useLanguage, useStrings } from '@/hooks/use-strings';
import { useToday } from '@/hooks/use-today';
import { addAll, draft } from '@/state/actions';
import { useStore } from '@/state/store';
import { useTheme } from '@/theme';
import { Browse } from './browse';

const RECENT = 4;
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
    <Screen back title={t.addTitle} footer={chosen.length ? <Button title={t.addMany(chosen.length)} onPress={addChosen} /> : undefined}>
      <SearchField
        value={query}
        onChange={setQuery}
        placeholder={t.addPlaceholder}
        label={t.addPlaceholder}
        focus={!!first}
        onSubmit={() => (!text ? undefined : results[0] && results[0].rank === 0 ? open({ productId: results[0].p.id, name: null }) : custom())}
      />

      {text ? (
        <View style={styles.results}>
          {results.map(({ p }) => {
            const pick = { productId: p.id, name: null };
            return (
              <Row
                key={p.id}
                photo={{ kind: 'set', key: p.photos[0] }}
                name={p.label[language]}
                note={noteOf(pick)}
                onPress={() => open(pick)}
                right={<Icon name="chevron" color={theme.muted} size={14} stroke={2.4} />}
              />
            );
          })}
          {exact ? null : (
            <Row photo={{ kind: 'set', key: 'pojemnik' }} name={t.addAsOwn(text)} last onPress={custom} right={<Icon name="plus" color={theme.tint} size={18} />} />
          )}
        </View>
      ) : (
        <>
          {recent.length ? (
            <>
              <SectionTitle title={t.recent} />
              <View>
                {recent.map((p, at) => {
                  const name = nameOf(p, language);
                  const n = counts[keyOf(p)] ?? 0;
                  return (
                    <Row
                      key={keyOf(p)}
                      photo={photoOf(p)}
                      name={name}
                      note={noteOf(p)}
                      last={at === recent.length - 1}
                      onPress={() => open(p)}
                      right={
                        n ? (
                          <Stepper value={String(n)} label={name} less={t.less} more={t.more} onLess={() => setCount(p, n - 1)} onMore={() => setCount(p, n + 1)} />
                        ) : (
                          <RoundButton icon="plus" kind="soft" size={34} label={t.addNamed(name)} onPress={() => setCount(p, 1)} />
                        )
                      }
                    />
                  );
                })}
              </View>
            </>
          ) : null}
          <Browse place={place} onPick={(p) => open({ productId: p.id, name: null })} />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  results: { marginTop: 8 },
});
