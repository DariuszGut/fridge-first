import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { brand, useTheme } from '@/theme';
import { GroupTitle } from './group';
import { Icon, type IconName } from './icon';
import { Press } from './press';
import { Text } from './text';

type Kind = 'green' | 'blue' | 'lime' | 'strong' | 'tinted' | 'soft' | 'plain';

/** `compact` is the small pill from the App Store rows. */
export function Button(props: {
  title: string;
  onPress: () => void;
  kind?: Kind;
  icon?: IconName;
  label?: string;
  disabled?: boolean;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { title, onPress, kind = 'green', icon, label, disabled, compact, style } = props;
  const theme = useTheme();
  const look = {
    green: { bg: theme.fill, ink: brand.white },
    blue: { bg: brand.blue, ink: brand.white },
    lime: { bg: brand.lime, ink: brand.ink },
    strong: { bg: theme.strong, ink: theme.onStrong },
    tinted: { bg: theme.tintSoft, ink: theme.tint },
    soft: { bg: theme.soft, ink: theme.tint },
    plain: { bg: 'transparent', ink: theme.tint },
  }[kind];
  return (
    <Press label={label ?? title} disabled={disabled} onPress={onPress} hitSlop={compact ? 6 : undefined} style={[styles.button, compact ? styles.compact : null, { backgroundColor: look.bg }, style]}>
      {icon ? <Icon name={icon} color={look.ink} size={compact ? 16 : 18} stroke={2.4} /> : null}
      <Text variant={compact ? 'strong' : 'h3'} color={look.ink} center style={styles.title}>
        {title}
      </Text>
    </Press>
  );
}

export function RoundButton({ icon, label, onPress, kind = 'card', size = 44 }: { icon: IconName; label: string; onPress: () => void; kind?: 'card' | 'soft'; size?: number }) {
  const theme = useTheme();
  return (
    <Press
      label={label}
      onPress={onPress}
      hitSlop={6}
      style={[styles.round, { width: size, height: size, borderRadius: size / 2, backgroundColor: kind === 'soft' ? theme.soft : theme.dark ? theme.card : theme.thumb }, kind === 'card' ? styles.raised : null]}
    >
      <Icon name={icon} color={kind === 'soft' ? theme.tint : theme.ink} size={size < 40 ? 15 : 18} stroke={2.4} />
    </Press>
  );
}

/** One choice out of a few, always visible. */
export function Segments<T extends string>(props: { title?: string; options: { value: T; label: string }[]; value: T | null; onChange: (value: T) => void }) {
  const theme = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={props.title}>
      {props.title ? <GroupTitle>{props.title}</GroupTitle> : null}
      <View style={[styles.segments, { backgroundColor: theme.track }]}>
        {props.options.map((o) => {
          const on = o.value === props.value;
          return (
            <Press
              key={o.value}
              label={o.label}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              hitSlop={{ top: 6, bottom: 6 }}
              onPress={() => props.onChange(o.value)}
              style={[styles.segment, on ? [styles.chosen, { backgroundColor: theme.thumb }] : null]}
            >
              <Text variant={on ? 'strong' : 'sub'} color={theme.ink} center maxFontSizeMultiplier={1.3}>
                {o.label}
              </Text>
            </Press>
          );
        })}
      </View>
    </View>
  );
}

/** The two-sided minus and plus control. */
export function StepButtons(props: { less: string; more: string; onLess: () => void; onMore: () => void; lessOff?: boolean; moreOff?: boolean }) {
  const theme = useTheme();
  return (
    <View style={[styles.steps, { backgroundColor: theme.soft }]}>
      <Press label={props.less} disabled={props.lessOff} onPress={props.onLess} hitSlop={{ top: 6, bottom: 6, left: 4 }} style={styles.step}>
        <Icon name="minus" color={theme.ink} size={16} stroke={2.4} />
      </Press>
      <View style={[styles.middle, { backgroundColor: theme.dark ? '#48484A' : '#C6C6C8' }]} />
      <Press label={props.more} disabled={props.moreOff} onPress={props.onMore} hitSlop={{ top: 6, bottom: 6, right: 4 }} style={styles.step}>
        <Icon name="plus" color={theme.ink} size={16} stroke={2.4} />
      </Press>
    </View>
  );
}

export function Stepper(props: { value: string; label: string; less: string; more: string; onLess: () => void; onMore: () => void; lessOff?: boolean; moreOff?: boolean }) {
  return (
    <View style={styles.stepper} accessible={false}>
      <Text center accessibilityLiveRegion="polite" style={styles.count}>
        {props.value}
      </Text>
      <StepButtons {...props} less={`${props.less}: ${props.label}`} more={`${props.more}: ${props.label}`} />
    </View>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 50, borderRadius: 25, paddingHorizontal: 14, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  compact: { minHeight: 32, borderRadius: 16, paddingHorizontal: 15, paddingVertical: 5, gap: 5 },
  title: { flexShrink: 1 },
  round: { alignItems: 'center', justifyContent: 'center' },
  raised: { boxShadow: '0 2px 12px rgba(0,0,0,0.10)' },
  segments: { flexDirection: 'row', padding: 2, borderRadius: 18 },
  segment: { flex: 1, minHeight: 32, borderRadius: 16, paddingHorizontal: 4, paddingVertical: 4, justifyContent: 'center' },
  chosen: { boxShadow: '0 1px 4px rgba(0,0,0,0.14)' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  count: { minWidth: 20, fontVariant: ['tabular-nums'] },
  steps: { flexDirection: 'row', alignItems: 'center', borderRadius: 17 },
  step: { width: 46, height: 34, alignItems: 'center', justifyContent: 'center' },
  middle: { width: 1, height: 18 },
});
