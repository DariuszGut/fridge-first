import { StyleSheet, View } from 'react-native';
import { Icon } from '@/components/icon';
import { Text } from '@/components/text';
import { addDays, daysBetween, type Day } from '@/domain/dates';
import { useStrings } from '@/hooks/use-strings';
import { brand } from '@/theme';

const MAX_STEPS = 5;

/** From the day it was opened to the last good day. Long periods show a bar instead of single days. */
export function Timeline({ openedOn, eatBy, today }: { openedOn: Day; eatBy: Day; today: Day }) {
  const t = useStrings();
  const total = daysBetween(openedOn, eatBy);
  const left = daysBetween(today, eatBy);
  const used = Math.max(0, Math.min(1, total ? (total - left) / total : 1));
  const days = total + 1 <= MAX_STEPS ? Array.from({ length: total + 1 }, (_, n) => addDays(openedOn, n)) : null;
  return (
    <View style={styles.panel}>
      <Text variant="h3" color={brand.white}>
        {left === 0 ? t.lastOpenDay(total) : t.openForDays(left, total)}
      </Text>
      {days ? (
        <View style={styles.steps}>
          {days.map((day, n) => {
            const done = day < today;
            const now = day === today;
            return (
              <View key={day} style={styles.step}>
                {n < total ? <View style={[styles.join, { backgroundColor: day < today ? brand.lime : '#3D7D67' }]} /> : null}
                <View style={[styles.dot, done ? styles.done : { borderColor: now ? brand.lime : '#3D7D67' }]}>
                  {done ? <Icon name="check" color={brand.ink} size={16} stroke={3} /> : null}
                </View>
                <Text variant="tag" color={brand.white} center maxFontSizeMultiplier={1.2}>
                  {t.dateShort(day)}
                </Text>
                <Text variant="note" color={brand.onGreenMuted} center maxFontSizeMultiplier={1.2}>
                  {now ? t.today : n === 0 ? t.stepOpened : ''}
                </Text>
              </View>
            );
          })}
        </View>
      ) : (
        <View>
          <View style={styles.track}>
            <View style={[styles.used, { width: `${used * 100}%` }]} />
          </View>
          <View style={styles.ends}>
            <Text variant="tag" color={brand.white}>{`${t.stepOpened} ${t.dateShort(openedOn)}`}</Text>
            <Text variant="tag" color={brand.white}>
              {t.dateShort(eatBy)}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { borderRadius: 24, borderCurve: 'continuous', backgroundColor: brand.green, paddingHorizontal: 16, paddingVertical: 16, gap: 14 },
  steps: { flexDirection: 'row' },
  step: { flex: 1, alignItems: 'center', gap: 2 },
  join: { position: 'absolute', height: 4, top: 12, left: '50%', width: '100%' },
  dot: { width: 28, height: 28, borderRadius: 14, borderWidth: 3, backgroundColor: brand.green, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  done: { backgroundColor: brand.lime, borderColor: brand.lime },
  track: { height: 10, borderRadius: 5, backgroundColor: '#3D7D67', overflow: 'hidden' },
  used: { height: 10, borderRadius: 5, backgroundColor: brand.lime },
  ends: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
});
