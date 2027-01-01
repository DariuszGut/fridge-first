import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Icon } from '@/components/icon';
import { Press } from '@/components/press';
import { Tag } from '@/components/rows';
import { Text } from '@/components/text';
import type { Day } from '@/domain/dates';
import type { StockGroup, StockLine } from '@/domain/stock';
import type { Item } from '@/domain/types';
import { describe, withAmount } from '@/hooks/describe';
import { useStrings } from '@/hooks/use-strings';
import { useTheme } from '@/theme';

/** What is at home, for a quick look in the shop: names and amounts only. A tap shows the dates and notes. */
export function Stock({ groups, today }: { groups: StockGroup[]; today: Day }) {
  const theme = useTheme();
  const t = useStrings();
  const [open, setOpen] = useState<string | null>(null);
  return groups.map((g) => (
    <View key={g.id} style={styles.group}>
      <View style={[styles.heading, { borderBottomColor: theme.line }]}>
        <Text variant="h3" accessibilityRole="header" style={styles.grow}>
          {t.groups[g.id]}
        </Text>
        {g.lines.length ? null : <Text variant="sub">{t.noneLeft}</Text>}
      </View>
      {g.lines.map((l) => (
        <Line key={l.key} line={l} today={today} open={open === l.key} onToggle={() => setOpen(open === l.key ? null : l.key)} />
      ))}
    </View>
  ));
}

function Line({ line, today, open, onToggle }: { line: StockLine; today: Day; open: boolean; onToggle: () => void }) {
  const theme = useTheme();
  const t = useStrings();
  const amount = line.grams ? t.grams(line.grams) : t.piecesShort(line.pieces);
  const where = line.place === 'freezer' ? t.inFreezer.toLocaleLowerCase() : null;
  return (
    <View style={[styles.line, { borderBottomColor: theme.line }]}>
      <Press label={[line.name, amount, where].filter(Boolean).join(', ')} accessibilityState={{ expanded: open }} onPress={onToggle} style={styles.row}>
        <View style={styles.name}>
          <Text>{line.name}</Text>
          {where ? <Text variant="note">{where}</Text> : null}
        </View>
        <Text style={styles.amount}>{amount}</Text>
        <View style={open ? styles.up : styles.down}>
          <Icon name="chevron" color={theme.muted} size={13} stroke={2.4} />
        </View>
      </Press>
      {open ? line.items.map((i) => <Package key={i.id} item={i} name={line.name} today={today} />) : null}
    </View>
  );
}

function Package({ item, name, today }: { item: Item; name: string; today: Day }) {
  const theme = useTheme();
  const t = useStrings();
  const router = useRouter();
  const { note, tag, colors } = describe(item, today, t);
  const info = withAmount(item, note, t);
  return (
    <Press
      label={[`${t.details}: ${name}`, tag, item.note, info].filter(Boolean).join(', ')}
      onPress={() => router.push({ pathname: '/item/[id]', params: { id: item.id } })}
      style={[styles.package, { backgroundColor: theme.tile }]}
    >
      <View style={styles.grow}>
        {item.note ? <Text variant="sub" color={theme.ink}>{item.note}</Text> : null}
        <Text variant="note">{info}</Text>
      </View>
      <Tag text={tag} colors={colors} />
    </Press>
  );
}

const styles = StyleSheet.create({
  group: { marginTop: 18 },
  grow: { flex: 1, minWidth: 0 },
  heading: { flexDirection: 'row', alignItems: 'baseline', gap: 12, paddingBottom: 6, borderBottomWidth: StyleSheet.hairlineWidth },
  line: { borderBottomWidth: StyleSheet.hairlineWidth },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44, paddingVertical: 6 },
  name: { flex: 1, minWidth: 0, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 8 },
  amount: { fontVariant: ['tabular-nums'] },
  down: { transform: [{ rotate: '90deg' }] },
  up: { transform: [{ rotate: '-90deg' }] },
  package: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, borderRadius: 14, borderCurve: 'continuous', paddingHorizontal: 12, paddingVertical: 8, marginBottom: 8 },
});
