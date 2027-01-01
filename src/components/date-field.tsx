import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { addDays, type Day } from '@/domain/dates';
import { useStrings } from '@/hooks/use-strings';
import { useTheme } from '@/theme';
import { StepButtons } from './buttons';
import { DateSheet } from './date-sheet';
import { Press } from './press';
import { Text } from './text';

/** A date with one-day steps; tapping the date itself opens the calendar. A row of a group. */
export function DateField({ label, value, today, onChange }: { label: string; value: Day; today: Day; onChange: (day: Day) => void }) {
  const theme = useTheme();
  const t = useStrings();
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.box}>
      <Press label={`${label}: ${t.fullDate(value)}. ${t.pickDate}`} onPress={() => setOpen(true)} style={styles.value}>
        <Text variant="note">{label}</Text>
        <Text variant="h3" color={theme.tint}>
          {t.date(value)}
        </Text>
      </Press>
      <StepButtons less={t.dayEarlier} more={t.dayLater} onLess={() => onChange(addDays(value, -1))} onMore={() => onChange(addDays(value, 1))} />
      {open ? (
        <DateSheet
          value={value}
          today={today}
          onClose={() => setOpen(false)}
          onPick={(day) => {
            onChange(day);
            setOpen(false);
          }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, minHeight: 60 },
  value: { flex: 1, paddingVertical: 8, justifyContent: 'center' },
});
