import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { Platform } from 'react-native';
import { useStrings } from '@/hooks/use-strings';
import { useTheme } from '@/theme';

const ios = Platform.OS === 'ios';

/** The system's own tab bar: glass on the iPhone, Material on Android. */
export default function TabsLayout() {
  const theme = useTheme();
  const t = useStrings();
  const android = ios ? {} : { backgroundColor: theme.bg, indicatorColor: theme.tintSoft, iconColor: { default: theme.muted, selected: theme.tint }, labelVisibilityMode: 'labeled' as const };
  // The screens leave room for the glass bar themselves (`tabBarSpace`).
  const own = { disableAutomaticContentInsets: ios };
  return (
    <NativeTabs tintColor={theme.tint} {...android}>
      <NativeTabs.Trigger name="index" {...own}>
        <NativeTabs.Trigger.Icon sf={{ default: 'refrigerator', selected: 'refrigerator.fill' }} md="kitchen" />
        <NativeTabs.Trigger.Label>{t.fridge}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="freezer" {...own}>
        <NativeTabs.Trigger.Icon sf="snowflake" md="ac_unit" />
        <NativeTabs.Trigger.Label>{t.freezer}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="search" {...own}>
        <NativeTabs.Trigger.Icon sf="magnifyingglass" md="search" />
        <NativeTabs.Trigger.Label>{t.searchTab}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="settings" {...own}>
        <NativeTabs.Trigger.Icon sf={{ default: 'gearshape', selected: 'gearshape.fill' }} md="settings" />
        <NativeTabs.Trigger.Label>{t.settings}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
