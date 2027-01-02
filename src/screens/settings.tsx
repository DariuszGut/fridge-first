import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState, Linking, StyleSheet, Switch, View } from 'react-native';
import { Segments, StepButtons } from '@/components/buttons';
import { ActionLine, Group, Line } from '@/components/group';
import { LargeTitle, Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { useStrings } from '@/hooks/use-strings';
import { askForReminders, reminderAccess, type ReminderAccess } from '@/services/reminders';
import { canShare } from '@/services/home-server';
import { changeSettings, useHome, useSettings } from '@/state/store';
import { useTheme } from '@/theme';

const STEP = 30;
const DAY_MINUTES = 24 * 60;
const clock = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;

export function Settings() {
  const theme = useTheme();
  const t = useStrings();
  const router = useRouter();
  const { reminder, reminderAt, language } = useSettings();
  const home = useHome();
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
  const isOn = reminder && access !== 'blocked' && access !== 'ask';

  return (
    <Screen tab grouped>
      <LargeTitle title={t.settings} />
      <View style={styles.list}>
        {canShare ? (
          <Group>
            <ActionLine title={t.household} note={home ? t.membersCount(Object.keys(home.members).length) : t.householdHint} onPress={() => router.push('/household')} />
          </Group>
        ) : null}
        <Group footer={access === 'unsupported' ? t.reminderWeb : access === 'blocked' ? t.reminderBlocked : undefined}>
          <Line label={t.reminder} note={t.reminderHint}>
            <Switch
              accessibilityLabel={t.reminder}
              value={isOn}
              onValueChange={(on) => void turn(on)}
              disabled={access === 'unsupported'}
              trackColor={{ true: '#2E9E6B', false: theme.track }}
              thumbColor="#FFFFFF"
              ios_backgroundColor={theme.track}
            />
          </Line>
          {isOn ? (
            <Line label={t.everyDayAt}>
              <Text variant="h3" color={theme.tint} accessibilityLiveRegion="polite">
                {clock(reminderAt)}
              </Text>
              <StepButtons less={t.halfHourEarlier} more={t.halfHourLater} onLess={() => move(-STEP)} onMore={() => move(STEP)} />
            </Line>
          ) : null}
          {access === 'blocked' ? <ActionLine title={t.openSystemSettings} onPress={() => void Linking.openSettings()} /> : null}
          <ActionLine title={t.soonLink} onPress={() => router.push('/soon')} />
        </Group>
        <Segments
          title={t.language}
          value={language ?? 'phone'}
          onChange={(v) => changeSettings({ language: v === 'phone' ? null : v })}
          options={[
            { value: 'phone', label: t.languagePhone },
            { value: 'pl', label: 'Polski' },
            { value: 'en', label: 'English' },
          ]}
        />
        <Group>
          <Line label={t.datesTitle} note={t.datesText} />
          <Line label={t.photosTitle} note={t.photosText} />
          <Line label={t.dataTitle} note={home ? t.dataShared : t.dataText} />
        </Group>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({ list: { gap: 24 } });
