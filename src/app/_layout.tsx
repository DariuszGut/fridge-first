import { Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold, useFonts } from '@expo-google-fonts/manrope';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Toasts } from '@/components/toast';
import { useReminders } from '@/hooks/use-reminders';
import { removeUnusedPhotos } from '@/services/own-photos';
import { onReminderTap } from '@/services/reminders';
import { getData, load, useStore } from '@/state/store';
import { useTheme } from '@/theme';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const theme = useTheme();
  const router = useRouter();
  const ready = useStore((s) => s.ready);
  const [fontsLoaded, fontError] = useFonts({ Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold });
  // A missing font must never keep the app closed: the system font takes over.
  const start = ready && (fontsLoaded || !!fontError);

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
