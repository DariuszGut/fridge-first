import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { ItemRow } from '@/components/rows';
import { BackButton, Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { addDays } from '@/domain/dates';
import { byUrgency, daysLeft, SOON_DAYS } from '@/domain/freshness';
import { useStrings } from '@/hooks/use-strings';
import { useToday } from '@/hooks/use-today';
import { useItems } from '@/state/store';
import { useTheme } from '@/theme';

/** Opens from the morning reminder: what to eat today and on the next three days. */
export function Soon() {
  const theme = useTheme();
  const t = useStrings();
  const today = useToday();
  const router = useRouter();
  const items = useItems()
    .filter((i) => i.place === 'fridge')
    .sort(byUrgency);

  return (
    <Screen>
      <BackButton />
      <Text variant="h1" style={styles.title}>
        {t.soonTitle}
      </Text>
      {Array.from({ length: SOON_DAYS + 1 }, (_, n) => {
        const day = addDays(today, n);
        const due = items.filter((i) => daysLeft(i, today) === n);
        const weekday = t.weekday(day);
        const [head, rest] = n === 0 ? [t.today, weekday] : n === 1 ? [t.tomorrow, weekday] : [weekday, t.date(day)];
        return (
          <View key={day} style={styles.day}>
            <Text variant="h2">
              {head.charAt(0).toUpperCase() + head.slice(1)} <Text color={theme.muted}>{rest}</Text>
            </Text>
            {due.map((i) => (
              <ItemRow key={i.id} item={i} today={today} onPress={() => router.push({ pathname: '/item/[id]', params: { id: i.id } })} />
            ))}
            {due.length ? null : (
              <View style={[styles.none, { borderColor: theme.dashed }]}>
                <Text color={theme.muted}>{t.soonNothing}</Text>
              </View>
            )}
          </View>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: 16, marginBottom: 14 },
  day: { gap: 8, marginBottom: 18 },
  none: { paddingHorizontal: 18, paddingVertical: 14, borderRadius: 24, borderWidth: 2, borderStyle: 'dashed' },
});
