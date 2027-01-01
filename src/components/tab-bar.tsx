import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStrings } from '@/hooks/use-strings';
import { MAX_WIDTH, useTheme, WEB_BAR_HEIGHT } from '@/theme';
import { Icon, type IconName } from './icon';
import { Press } from './press';
import { Text } from './text';

/** Only for the browser: it has no system tab bar, so this one imitates the iPhone's. */
export function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const theme = useTheme();
  const t = useStrings();
  const insets = useSafeAreaInsets();
  const looks: Record<string, { icon: IconName; label: string }> = {
    index: { icon: 'fridge', label: t.fridge },
    freezer: { icon: 'freezer', label: t.freezer },
    search: { icon: 'search', label: t.searchTab },
    settings: { icon: 'settings', label: t.settings },
  };
  return (
    <View pointerEvents="box-none" style={[styles.place, { bottom: Math.max(insets.bottom, 16) }]}>
      <View accessibilityRole="tablist" style={[styles.bar, { backgroundColor: theme.dark ? 'rgba(44,44,46,0.94)' : 'rgba(255,255,255,0.94)' }]}>
        {state.routes.map((route, i) => {
          const look = looks[route.name];
          if (!look) return null;
          const on = state.index === i;
          const color = on ? theme.tint : theme.ink;
          return (
            <Press
              key={route.key}
              label={look.label}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              onPress={() => (on ? undefined : navigateToTab(route.key))}
              style={[styles.tab, { backgroundColor: on ? (theme.dark ? '#48484A' : '#E9E9EC') : 'transparent' }]}
            >
              <Icon name={look.icon} color={color} size={24} />
              <Text color={color} numberOfLines={1} maxFontSizeMultiplier={1.2} style={styles.label}>
                {look.label}
              </Text>
            </Press>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  place: { position: 'absolute', left: 0, right: 0, width: '100%', maxWidth: MAX_WIDTH, marginHorizontal: 'auto', paddingHorizontal: 20 },
  bar: { height: WEB_BAR_HEIGHT, padding: 4, borderRadius: 30, flexDirection: 'row', boxShadow: '0 4px 24px rgba(0,0,0,0.16)' },
  tab: { flex: 1, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 11, lineHeight: 14, fontWeight: '600' },
});
