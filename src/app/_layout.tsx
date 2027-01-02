import { DarkTheme, DefaultTheme, Stack, ThemeProvider, useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Toasts } from '@/components/toast';
import { useHouseholdSync } from '@/hooks/use-household-sync';
import { useReminders } from '@/hooks/use-reminders';
import { removeUnusedPhotos } from '@/services/own-photos';
import { onReminderTap } from '@/services/reminders';
import { getData, load, useStore } from '@/state/store';
import { useTheme } from '@/theme';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const theme = useTheme();
  const router = useRouter();
  const start = useStore((s) => s.ready);

  useEffect(() => {
    void load().then(() => {
      removeUnusedPhotos(new Set(getData().items.flatMap((i) => (i.photo.kind === 'own' ? [i.photo.uri] : []))));
    });
  }, []);

  useEffect(() => {
    if (!start) return;
    void SplashScreen.hideAsync();
    return onReminderTap(() => router.push('/soon'));
  }, [start, router]);

  useReminders();
  useHouseholdSync();

  if (!start) return null;
  const base = theme.dark ? DarkTheme : DefaultTheme;
  return (
    <ThemeProvider value={{ ...base, colors: { ...base.colors, background: theme.bg, card: theme.bg, text: theme.ink } }}>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.bg } }} />
      <Toasts />
    </ThemeProvider>
  );
}
