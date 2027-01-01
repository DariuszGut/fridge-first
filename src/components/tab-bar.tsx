import { useRouter } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStrings } from '@/hooks/use-strings';
import { BAR_HEIGHT, brand, GUTTER, MAX_WIDTH, useTheme } from '@/theme';
import { Icon, type IconName } from './icon';
import { Press } from './press';
import { Text } from './text';

const PADDING = 6;
const GAP = 2;
const SPACE = 10;
/** Below this the open tab shows only its name, so the name still fits. */
const ROOM_FOR_ICON = 140;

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
  // Plain widths on purpose. On a phone, React Native keeps the old size of a view whose `flex` or `flexBasis` changes
  // later, so tabs that swapped those on a tap ended up on top of each other. The browser does not show this.
  const { width } = useWindowDimensions();
  const bar = Math.min(width, MAX_WIDTH) - 2 * GUTTER - SPACE - BAR_HEIGHT;
  const closed = width < 350 ? 44 : 48;
  const open = bar - 2 * PADDING - (state.routes.length - 1) * (closed + GAP);
  const nameOnly = open < ROOM_FOR_ICON;
  const inFreezer = state.routes[state.index]?.name === 'freezer';
  return (
    <View pointerEvents="box-none" style={[styles.place, { bottom: Math.max(insets.bottom, 16) }]}>
      <View accessibilityRole="tablist" style={[styles.bar, { width: bar, backgroundColor: theme.bar }]}>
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
              style={[styles.tab, on ? [styles.tabOn, { width: open }, nameOnly && styles.tight] : [styles.tabOff, { width: closed }]]}
            >
              {on && nameOnly ? null : <Icon name={look.icon} color={on ? brand.ink : brand.white} />}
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
  place: { position: 'absolute', left: 0, right: 0, width: '100%', maxWidth: MAX_WIDTH, marginHorizontal: 'auto', paddingHorizontal: GUTTER, flexDirection: 'row', gap: SPACE },
  bar: { height: BAR_HEIGHT, padding: PADDING, borderRadius: 32, flexDirection: 'row', alignItems: 'center', gap: GAP, boxShadow: '0 10px 24px rgba(10,30,22,0.22)' },
  tab: { height: 52, borderRadius: 26, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  tight: { paddingHorizontal: 2 },
  tabOff: { paddingHorizontal: 0, gap: 0, backgroundColor: 'transparent' },
  tabOn: { paddingHorizontal: 10, gap: 7, backgroundColor: '#FFFFFF' },
  label: { flexShrink: 1 },
  add: { width: BAR_HEIGHT, height: BAR_HEIGHT, borderRadius: 32, backgroundColor: brand.lime, alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 24px rgba(10,30,22,0.16)' },
});
