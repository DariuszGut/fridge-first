import { StyleSheet, TextInput, View } from 'react-native';
import { MAX_GRAMS } from '@/domain/form';
import { useStrings } from '@/hooks/use-strings';
import { fonts, useTheme } from '@/theme';
import { Press } from './press';
import { Text } from './text';

const COMMON = [250, 500, 1000];

/** Weight in grams: type it or tap a common one. Tapping the chosen one again clears it. */
export function WeightField({ value, each, onChange }: { value: number | null; each?: boolean; onChange: (grams: number | null) => void }) {
  const theme = useTheme();
  const t = useStrings();
  const label = each ? t.weightEach : t.weight;
  return (
    <View style={[styles.box, { backgroundColor: theme.card }]}>
      <View style={styles.row}>
        <View style={styles.words}>
          <Text variant="strong">{label}</Text>
          <Text variant="note">{t.weightOptional}</Text>
        </View>
        <View style={[styles.field, { backgroundColor: theme.soft }]}>
          <TextInput
            value={value ? String(value) : ''}
            onChangeText={(text) => {
              const grams = Number(text.replace(/\D/g, ''));
              onChange(grams ? Math.min(MAX_GRAMS, grams) : null);
            }}
            placeholder="0"
            placeholderTextColor={theme.muted}
            accessibilityLabel={`${label}, ${t.weightOptional}`}
            keyboardType="number-pad"
            inputMode="numeric"
            maxLength={5}
            selectTextOnFocus
            style={[styles.input, { color: theme.ink }]}
          />
          <Text variant="h3">g</Text>
        </View>
      </View>
      <View style={styles.row}>
        {COMMON.map((grams) => {
          const on = grams === value;
          return (
            <Press
              key={grams}
              label={t.grams(grams)}
              accessibilityState={{ selected: on }}
              onPress={() => onChange(on ? null : grams)}
              style={[styles.common, { backgroundColor: on ? theme.strong : theme.soft }]}
            >
              <Text variant="strong" color={on ? theme.onStrong : theme.ink} center>
                {t.grams(grams)}
              </Text>
            </Press>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { padding: 10, borderRadius: 32, gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  words: { flex: 1, paddingLeft: 10 },
  field: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 48, borderRadius: 24, paddingHorizontal: 16 },
  input: { width: 62, height: 48, padding: 0, textAlign: 'right', fontFamily: fonts[800], fontSize: 17 },
  common: { flex: 1, minHeight: 44, borderRadius: 22, justifyContent: 'center' },
});
