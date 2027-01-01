import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState, Linking, StyleSheet, Switch, View } from 'react-native';
import { Button, RoundButton, Segments } from '@/components/buttons';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { useStrings } from '@/hooks/use-strings';
import { askForReminders, reminderAccess, type ReminderAccess } from '@/services/reminders';
import { changeSettings, useSettings } from '@/state/store';
import { brand, useTheme } from '@/theme';

const STEP = 30;
const DAY_MINUTES = 24 * 60;
const clock = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;

export function Settings() {
  const theme = useTheme();
  const t = useStrings();
  const router = useRouter();
  const { reminder, reminderAt, language } = useSettings();
  const [access, setAccess] = useState<ReminderAccess | null>(null);

  useEffect(() => {
    // The permission can change in the phone settings while the app waits in the background.
    const check = () => void reminderAccess().then(setAccess, () => undefined);
    check();
    const sub = AppState.addEventListener('change', (s) => (s === 'active' ? check() : undefined));
    return () => sub.remove();
  }, []);

  const turn = async (on: boolean) => {
    if (!on) return changeSettings({ reminder: false });
    const answer = await askForReminders(t.reminder).catch(() => 'blocked' as const);
    setAccess(answer);
    // Asked before planning, so the reminder is on only when it can really appear.
    if (answer === 'granted') changeSettings({ reminder: true });
  };
  const move = (by: number) => changeSettings({ reminderAt: (reminderAt + by + DAY_MINUTES) % DAY_MINUTES });
  const card = [styles.card, { backgroundColor: theme.card }];
  const isOn = reminder && access !== 'blocked' && access !== 'ask';

  return (
    <Screen bar>
      <Text variant="h1" style={styles.title}>
        {t.settings}
      </Text>
      <View style={styles.list}>
        <View style={card}>
          <View style={styles.line}>
            <View style={styles.fill}>
              <Text variant="h3">{t.reminder}</Text>
              <Text variant="note">{t.reminderHint}</Text>
            </View>
            <Switch
              accessibilityLabel={t.reminder}
              value={isOn}
              onValueChange={(on) => void turn(on)}
              disabled={access === 'unsupported'}
              trackColor={{ true: theme.dark ? '#2E9E6B' : brand.green, false: theme.dashed }}
              thumbColor="#FFFFFF"
              ios_backgroundColor={theme.dashed}
            />
          </View>
          {isOn ? (
            <View style={[styles.line, styles.time, { borderColor: theme.line }]}>
              <View style={styles.fill}>
                <Text variant="note">{t.everyDayAt}</Text>
                <Text variant="hero" accessibilityLiveRegion="polite">
                  {clock(reminderAt)}
                </Text>
              </View>
              <RoundButton icon="minus" kind="soft" label={t.halfHourEarlier} onPress={() => move(-STEP)} />
              <RoundButton icon="plus" kind="strong" label={t.halfHourLater} onPress={() => move(STEP)} />
            </View>
          ) : null}
          {access === 'blocked' ? (
            <View style={styles.blocked}>
              <Text variant="note">{t.reminderBlocked}</Text>
              <Button compact kind="soft" title={t.openSystemSettings} onPress={() => void Linking.openSettings()} />
            </View>
          ) : null}
          {access === 'unsupported' ? <Text variant="note">{t.reminderWeb}</Text> : null}
          <Button compact kind="soft" icon="calendar" title={t.soonLink} onPress={() => router.push('/soon')} style={styles.soon} />
        </View>
        <View style={card}>
          <Segments
            onCard
            title={t.language}
            value={language ?? 'phone'}
            onChange={(v) => changeSettings({ language: v === 'phone' ? null : v })}
            options={[
              { value: 'phone', label: t.languagePhone },
              { value: 'pl', label: 'Polski' },
              { value: 'en', label: 'English' },
            ]}
          />
        </View>
        {(
          [
            [t.datesTitle, t.datesText],
            [t.photosTitle, t.photosText],
            [t.dataTitle, t.dataText],
          ] as const
        ).map(([title, text]) => (
          <View key={title} style={card}>
            <Text variant="h3">{title}</Text>
            <Text variant="note">{text}</Text>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  title: { marginBottom: 14 },
  list: { gap: 10 },
  card: { borderRadius: 28, paddingHorizontal: 18, paddingVertical: 16 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  time: { marginTop: 14, paddingTop: 14, borderTopWidth: 1 },
  blocked: { marginTop: 10, gap: 8, alignItems: 'flex-start' },
  soon: { marginTop: 14 },
});
