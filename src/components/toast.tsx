import { usePathname } from 'expo-router';
import { useEffect } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStrings } from '@/hooks/use-strings';
import { hideProblem, hideToast, undo, useStore } from '@/state/store';
import { ADD_SIZE, brand, GUTTER, MAX_WIDTH, tabBarSpace } from '@/theme';
import { Press } from './press';
import { Text } from './text';

const VISIBLE_MS = 6000;

/** Short messages above the bottom edge, with a way to take the last change back. */
export function Toasts() {
  const toast = useStore((s) => s.toast);
  const problem = useStore((s) => s.problem);
  const t = useStrings();
  const insets = useSafeAreaInsets();
  const path = usePathname();
  const overBar = path === '/' || path === '/freezer' || path === '/search' || path === '/settings';

  useEffect(() => {
    if (!toast) return;
    if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(toast.text);
    const timer = setTimeout(() => hideToast(toast.id), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  if (!toast && !problem) return null;
  const bottom = overBar ? (Platform.OS === 'android' ? insets.bottom + 80 : tabBarSpace(insets.bottom)) + ADD_SIZE + 28 : Math.max(insets.bottom, 16) + 66;
  return (
    <View pointerEvents="box-none" style={[styles.place, { bottom }]}>
      {problem ? (
        <View style={[styles.toast, { backgroundColor: '#C8351F' }]} accessibilityRole="alert">
          <Text variant="strong" color={brand.white} style={styles.text}>
            {t[problem]}
          </Text>
          <Press label={t.close} onPress={hideProblem} style={styles.action}>
            <Text variant="h3" color={brand.white}>
              {t.close}
            </Text>
          </Press>
        </View>
      ) : null}
      {toast ? (
        <Animated.View key={toast.id} entering={FadeInDown.duration(180)} exiting={FadeOut.duration(120)} style={[styles.toast, { backgroundColor: path === '/freezer' ? brand.blue : brand.green }]} accessibilityLiveRegion="polite">
          <Text variant="strong" color={brand.white} style={styles.text}>
            {toast.text}
          </Text>
          {toast.undo ? (
            <Press label={t.undo} onPress={undo} style={styles.action}>
              <Text variant="h3" color={brand.lime}>
                {t.undo}
              </Text>
            </Press>
          ) : null}
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  place: { position: 'absolute', left: 0, right: 0, paddingHorizontal: GUTTER, maxWidth: MAX_WIDTH, width: '100%', marginHorizontal: 'auto', gap: 8 },
  toast: { minHeight: 50, borderRadius: 25, paddingLeft: 20, paddingRight: 8, paddingVertical: 6, flexDirection: 'row', alignItems: 'center', boxShadow: '0 8px 20px rgba(10,30,22,0.25)' },
  text: { flex: 1 },
  action: { minHeight: 44, paddingHorizontal: 14, justifyContent: 'center' },
});
