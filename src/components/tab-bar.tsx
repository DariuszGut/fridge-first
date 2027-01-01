import { useRouter } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStrings } from '@/hooks/use-strings';
import { BAR_HEIGHT, brand, GUTTER, MAX_WIDTH, useTheme } from '@/theme';
import { Icon, type IconName } from './icon';
import { Press } from './press';
import { Text } from './text';

export function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const theme = useTheme();
  const t = useStrings();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const looks: Record<string, { icon: IconName; label: string }> = {
    index: { icon: 'fridge', label: t.fridge },
    freezer: { icon: 'freezer', label: t.freezer },
    settings: { icon: 'settings', label: t.settings },
  };
  const inFreezer = state.routes[state.index]?.name === 'freezer';
  return (
    <View pointerEvents="box-none" style={[styles.place, { bottom: Math.max(insets.bottom, 16) }]}>
      <View accessibilityRole="tablist" style={[styles.bar, { backgroundColor: theme.bar }]}>
        {state.routes.map((route, i) => {
          const look = looks[route.name];
          if (!look) return null;
          const on = state.index === i;
          return (
            <Press
              key={route.key}
              label={look.label}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              onPress={() => (on ? undefined : navigateToTab(route.key))}
              style={[styles.tab, on ? styles.tabOn : styles.tabOff]}
            >
              <Icon name={look.icon} color={on ? brand.ink : brand.white} />
              {on ? (
                <Text variant="strong" color={brand.ink} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} maxFontSizeMultiplier={1.15} style={styles.label}>
                  {look.label}
                </Text>
              ) : null}
            </Press>
          );
        })}
      </View>
      <Press label={t.addProduct} onPress={() => router.push(inFreezer ? '/add?place=freezer' : '/add')} style={styles.add}>
        <Icon name="plus" color={brand.ink} size={28} stroke={2.4} />
      </Press>
    </View>
  );
}

const styles = StyleSheet.create({
  place: { position: 'absolute', left: 0, right: 0, width: '100%', maxWidth: MAX_WIDTH, marginHorizontal: 'auto', paddingHorizontal: GUTTER, flexDirection: 'row', gap: 10 },
  bar: { flex: 1, height: BAR_HEIGHT, padding: 6, borderRadius: 32, flexDirection: 'row', alignItems: 'center', gap: 2, boxShadow: '0 10px 24px rgba(10,30,22,0.22)' },
  tab: { height: 52, borderRadius: 26, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  // Both states set the same properties, and only the open tab may grow or shrink, so the three always add up to the bar.
  tabOff: { flexGrow: 0, flexShrink: 0, flexBasis: 48, minWidth: 0, paddingHorizontal: 0, gap: 0, backgroundColor: 'transparent' },
  tabOn: { flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0, paddingHorizontal: 10, gap: 7, backgroundColor: '#FFFFFF' },
  label: { flexShrink: 1 },
  add: { width: BAR_HEIGHT, height: BAR_HEIGHT, borderRadius: 32, backgroundColor: brand.lime, alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 24px rgba(10,30,22,0.16)' },
});
