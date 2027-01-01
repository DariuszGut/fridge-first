import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Photo } from '@/components/photo';
import { Press } from '@/components/press';
import { SectionTitle } from '@/components/rows';
import { Text } from '@/components/text';
import { productGroups, type GroupId, type Product } from '@/data/catalog';
import type { Place } from '@/domain/types';
import { useLanguage, useStrings } from '@/hooks/use-strings';
import { brand, GUTTER, useTheme } from '@/theme';

const COLUMNS = 3;

/** Every product we know, split into categories. The pills narrow the list down to one of them. */
export function Browse({ place, onPick }: { place: Place; onPick: (product: Product) => void }) {
  const theme = useTheme();
  const t = useStrings();
  const language = useLanguage();
  const [only, setOnly] = useState<GroupId | null>(null);
  const groups = productGroups(language, place);

  return (
    <>
      <SectionTitle title={t.categories} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={styles.bar} contentContainerStyle={styles.pills}>
        {[null, ...groups.map((g) => g.id)].map((id) => {
          const on = id === only;
          const name = id ? t.groups[id] : t.allGroups;
          return (
            <Press
              key={id ?? 'all'}
              label={name}
              accessibilityState={{ selected: on }}
              hitSlop={{ top: 4, bottom: 4 }}
              onPress={() => setOnly(id)}
              style={[styles.pill, { backgroundColor: on ? theme.fill : theme.soft }]}
            >
              <Text variant="strong" color={on ? brand.white : theme.ink}>
                {name}
              </Text>
            </Press>
          );
        })}
      </ScrollView>
      {groups
        .filter((g) => !only || g.id === only)
        .map((g) => (
          <View key={g.id}>
            {only ? null : (
              <Text variant="h3" accessibilityRole="header" style={styles.heading}>
                {t.groups[g.id]}
              </Text>
            )}
            <View style={[styles.grid, only ? styles.alone : null]}>
              {g.products.map((p) => (
                <Press key={p.id} label={p.label[language]} onPress={() => onPick(p)} style={[styles.cell, { backgroundColor: theme.tile }]}>
                  <Photo photo={{ kind: 'set', key: p.photos[0] }} size={70} />
                  <Text variant="note" color={theme.ink} center numberOfLines={2}>
                    {p.label[language]}
                  </Text>
                </Press>
              ))}
              {/* Keeps the cells of an unfinished last row as wide as the others. */}
              {Array.from({ length: (COLUMNS - (g.products.length % COLUMNS)) % COLUMNS }, (_, i) => (
                <View key={i} style={styles.space} />
              ))}
            </View>
          </View>
        ))}
    </>
  );
}

const styles = StyleSheet.create({
  bar: { marginHorizontal: -GUTTER, flexGrow: 0 },
  pills: { paddingHorizontal: GUTTER, paddingVertical: 6, gap: 8 },
  pill: { minHeight: 36, paddingHorizontal: 15, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  heading: { marginTop: 18 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 8 },
  alone: { marginTop: 10 },
  cell: { flexGrow: 1, flexBasis: '30%', borderRadius: 18, borderCurve: 'continuous', paddingHorizontal: 6, paddingVertical: 10, alignItems: 'center', gap: 4 },
  space: { flexGrow: 1, flexBasis: '30%', paddingHorizontal: 6 },
});
