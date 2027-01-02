import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, RoundButton } from '@/components/buttons';
import { Text } from '@/components/text';
import { daysBetween, type Day } from '@/domain/dates';
import type { LogEntry } from '@/domain/types';
import { nameOf, useLanguage, useStrings } from '@/hooks/use-strings';
import { dontBuy } from '@/state/actions';
import { useTheme } from '@/theme';

/** Few enough to keep what is at home in sight. */
const SHOWN = 4;

/** What ran out lately, as suggestions for the shopping. */
export function RunOut({ products, today }: { products: LogEntry[]; today: Day }) {
  const theme = useTheme();
  const t = useStrings();
  const language = useLanguage();
  const router = useRouter();
  const [all, setAll] = useState(false);
  if (!products.length) return null;
  const shown = all ? products : products.slice(0, SHOWN);
  const line = { borderBottomColor: theme.line };
  return (
    <View style={styles.group}>
      <View style={[styles.heading, line]}>
        <Text variant="h3" accessibilityRole="header">
          {t.ranOut}
        </Text>
        <Text variant="sub">{t.ranOutHint}</Text>
      </View>
      {shown.map((p) => {
        const name = nameOf(p, language);
        return (
          <View key={p.productId ?? p.name} style={[styles.row, line]}>
            <View style={styles.words}>
              <Text>{name}</Text>
              <Text variant="note">{[p.note, t.daysAgo(Math.max(0, daysBetween(p.day, today)))].filter(Boolean).join(', ')}</Text>
            </View>
            <Button
              compact
              kind="soft"
              title={t.bought}
              label={`${name}: ${t.bought}`}
              onPress={() => router.push({ pathname: '/add-details', params: p.productId ? { product: p.productId } : { name: p.name ?? '' } })}
            />
            <RoundButton icon="close" kind="soft" size={32} label={t.dontBuy(name)} onPress={() => dontBuy(p, name, t)} />
          </View>
        );
      })}
      {products.length > SHOWN ? <Button compact kind="plain" title={all ? t.showLess : t.showAll(products.length)} onPress={() => setAll(!all)} style={styles.more} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { marginTop: 18 },
  heading: { paddingBottom: 6, borderBottomWidth: StyleSheet.hairlineWidth },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52, paddingVertical: 6, borderBottomWidth: StyleSheet.hairlineWidth },
  words: { flex: 1, minWidth: 0 },
  more: { alignSelf: 'flex-start', marginTop: 4, paddingHorizontal: 0 },
});
