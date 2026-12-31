import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { dayParts, monthGrid, type Day } from '@/domain/dates';
import { useStrings } from '@/hooks/use-strings';
import { brand, useTheme } from '@/theme';
import { RoundButton } from './buttons';
import { Press } from './press';
import { Sheet } from './sheet';
import { Text } from './text';

/** A month calendar for picking an exact date. */
export function DateSheet({ value, today, onPick, onClose }: { value: Day; today: Day; onPick: (day: Day) => void; onClose: () => void }) {
  const theme = useTheme();
  const t = useStrings();
  const [shown, setShown] = useState(() => {
    const p = dayParts(value);
    return { year: p.year, month: p.month };
  });
  const move = (by: number) => {
    const total = shown.year * 12 + shown.month + by;
    setShown({ year: Math.floor(total / 12), month: total % 12 });
  };
  return (
    <Sheet title={t.pickDate} onClose={onClose}>
      <View style={styles.head}>
        <RoundButton icon="previous" label={t.previousMonth} onPress={() => move(-1)} />
        <Text variant="h3" center style={styles.fill} accessibilityLiveRegion="polite">
          {t.monthYear(shown.year, shown.month)}
        </Text>
        <RoundButton icon="chevron" label={t.nextMonth} onPress={() => move(1)} />
      </View>
      <View style={styles.week}>
        {t.weekdaysNarrow.map((d) => (
          <Text key={d} variant="note" center style={styles.fill}>
            {d}
          </Text>
        ))}
      </View>
      {monthGrid(shown.year, shown.month).map((week, n) => (
        <View key={n} style={styles.week}>
          {week.map((day, i) => {
            if (!day) return <View key={i} style={styles.fill} />;
            const on = day === value;
            return (
              <Press
                key={i}
                label={t.fullDate(day)}
                accessibilityState={{ selected: on }}
                onPress={() => onPick(day)}
                style={[styles.day, { backgroundColor: on ? brand.green : theme.card }, day === today && !on ? { borderWidth: 2, borderColor: theme.outline } : null]}
              >
                <Text variant="strong" color={on ? brand.white : theme.ink} maxFontSizeMultiplier={1.2}>
                  {dayParts(day).date}
                </Text>
              </Press>
            );
          })}
        </View>
      ))}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  head: { flexDirection: 'row', alignItems: 'center' },
  week: { flexDirection: 'row', gap: 4 },
  day: { flex: 1, minHeight: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
