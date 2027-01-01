import { StyleSheet, TextInput, View } from 'react-native';
import { MAX_GRAMS } from '@/domain/form';
import { useStrings } from '@/hooks/use-strings';
import { useTheme } from '@/theme';
import { Line } from './group';
import { Press } from './press';
import { Text } from './text';

const COMMON = [250, 500, 1000];

/** Weight in grams: type it or tap a common one. Tapping the chosen one again clears it. A row of a group. */
export function WeightField({ value, each, onChange }: { value: number | null; each?: boolean; onChange: (grams: number | null) => void }) {
  const theme = useTheme();
  const t = useStrings();
  const label = each ? t.weightEach : t.weight;
  return (
    <View>
      <Line label={label} note={t.weightOptional}>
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
          <Text>g</Text>
        </View>
      </Line>
      <View style={styles.common}>
        {COMMON.map((grams) => {
          const on = grams === value;
          return (
            <Press
              key={grams}
              label={t.grams(grams)}
              accessibilityState={{ selected: on }}
              hitSlop={{ top: 4, bottom: 6 }}
              onPress={() => onChange(on ? null : grams)}
              style={[styles.pill, { backgroundColor: on ? theme.fill : theme.soft }]}
            >
              <Text variant="strong" color={on ? '#FFFFFF' : theme.tint} center>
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
  field: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 36, borderRadius: 18, paddingHorizontal: 14 },
  input: { width: 56, height: 36, padding: 0, textAlign: 'right', fontSize: 17 },
  common: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingBottom: 12 },
  pill: { flex: 1, minHeight: 34, borderRadius: 17, justifyContent: 'center' },
});
