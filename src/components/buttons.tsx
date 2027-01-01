import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { brand, useTheme } from '@/theme';
import { Icon, type IconName } from './icon';
import { Press } from './press';
import { Text } from './text';

type Kind = 'green' | 'blue' | 'lime' | 'strong' | 'outline' | 'soft' | 'plain' | 'card';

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
    green: { bg: brand.green, ink: brand.white },
    blue: { bg: brand.blue, ink: brand.white },
    lime: { bg: brand.lime, ink: brand.ink },
    strong: { bg: theme.strong, ink: theme.onStrong },
    outline: { bg: 'transparent', ink: theme.outline },
    soft: { bg: theme.soft, ink: theme.ink },
    plain: { bg: 'transparent', ink: theme.ink },
    card: { bg: theme.card, ink: theme.ink },
  }[kind];
  return (
    <Press
      label={label ?? title}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.button,
        compact ? styles.compact : null,
        { backgroundColor: look.bg },
        kind === 'outline' ? { borderWidth: 2, borderColor: theme.outline } : null,
        style,
      ]}
    >
      {icon ? <Icon name={icon} color={look.ink} size={compact ? 18 : 20} stroke={2.4} /> : null}
      <Text variant={compact ? 'strong' : 'h3'} color={look.ink} center style={styles.title}>
        {title}
      </Text>
    </Press>
  );
}

export function RoundButton(props: {
  icon: IconName;
  label: string;
  onPress: () => void;
  kind?: 'card' | 'soft' | 'strong' | 'lime';
  size?: number;
  disabled?: boolean;
}) {
  const { icon, label, onPress, kind = 'card', size = 48, disabled } = props;
  const theme = useTheme();
  const look = {
    card: { bg: theme.card, ink: theme.ink },
    soft: { bg: theme.soft, ink: theme.ink },
    strong: { bg: theme.strong, ink: theme.onStrong },
    lime: { bg: brand.lime, ink: brand.ink },
  }[kind];
  return (
    <Press label={label} onPress={onPress} disabled={disabled} hitSlop={4} style={[styles.round, { width: size, height: size, borderRadius: size / 2, backgroundColor: look.bg }]}>
      <Icon name={icon} color={look.ink} />
    </Press>
  );
}

/** One choice out of two or three, always visible. */
export function Segments<T extends string>(props: { title?: string; options: { value: T; label: string }[]; value: T | null; onChange: (value: T) => void; onCard?: boolean }) {
  const theme = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={props.title}>
      {props.title ? <FieldTitle>{props.title}</FieldTitle> : null}
      <View style={[styles.segments, { backgroundColor: props.onCard ? theme.soft : theme.card }]}>
        {props.options.map((o) => {
          const on = o.value === props.value;
          return (
            <Press
              key={o.value}
              label={o.label}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              onPress={() => props.onChange(o.value)}
              style={[styles.segment, on ? { backgroundColor: theme.strong } : null]}
            >
              <Text variant="strong" color={on ? theme.onStrong : theme.ink} center>
                {o.label}
              </Text>
            </Press>
          );
        })}
      </View>
    </View>
  );
}

export function FieldTitle({ children }: { children: string }) {
  return (
    <Text variant="strong" style={styles.fieldTitle}>
      {children}
    </Text>
  );
}

export function Stepper(props: { value: string; label: string; less: string; more: string; onLess: () => void; onMore: () => void; lessOff?: boolean; moreOff?: boolean }) {
  return (
    <View style={styles.stepper} accessible={false}>
      <RoundButton icon="minus" kind="soft" size={44} label={`${props.less}: ${props.label}`} onPress={props.onLess} disabled={props.lessOff} />
      <Text variant="h3" center accessibilityLiveRegion="polite" style={styles.count}>
        {props.value}
      </Text>
      <RoundButton icon="plus" kind="strong" size={44} label={`${props.more}: ${props.label}`} onPress={props.onMore} disabled={props.moreOff} />
    </View>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 58, borderRadius: 29, paddingHorizontal: 12, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  compact: { minHeight: 46, borderRadius: 23, paddingHorizontal: 14, gap: 6 },
  title: { flexShrink: 1 },
  round: { alignItems: 'center', justifyContent: 'center' },
  segments: { flexDirection: 'row', gap: 4, padding: 4, borderRadius: 28 },
  segment: { flex: 1, minHeight: 46, borderRadius: 23, paddingHorizontal: 6, paddingVertical: 6, justifyContent: 'center' },
  fieldTitle: { marginBottom: 8, marginLeft: 4 },
  stepper: { flexDirection: 'row', alignItems: 'center' },
  count: { minWidth: 34, paddingHorizontal: 8 },
});
