import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { addDays, type Day } from '@/domain/dates';
import { useStrings } from '@/hooks/use-strings';
import { useTheme } from '@/theme';
import { RoundButton } from './buttons';
import { DateSheet } from './date-sheet';
import { Icon } from './icon';
import { Press } from './press';
import { Text } from './text';

/** A date with one-day steps; tapping the date itself opens the calendar. */
export function DateField({ label, value, today, onChange }: { label: string; value: Day; today: Day; onChange: (day: Day) => void }) {
  const theme = useTheme();
  const t = useStrings();
  const [open, setOpen] = useState(false);
  return (
    <View style={[styles.box, { backgroundColor: theme.card }]}>
      <Press label={`${label}: ${t.fullDate(value)}. ${t.pickDate}`} onPress={() => setOpen(true)} style={styles.value}>
        <Text variant="note">{label}</Text>
        <View style={styles.date}>
          <Text variant="h3" style={styles.shrink}>
            {t.date(value)}
          </Text>
          <Icon name="calendar" color={theme.muted} size={18} />
        </View>
      </Press>
      <RoundButton icon="minus" kind="soft" label={t.dayEarlier} onPress={() => onChange(addDays(value, -1))} />
      <RoundButton icon="plus" kind="strong" label={t.dayLater} onPress={() => onChange(addDays(value, 1))} />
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
  box: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 10, borderRadius: 34 },
  value: { flex: 1, paddingLeft: 10, minHeight: 48, justifyContent: 'center' },
  date: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  shrink: { flexShrink: 1 },
});
