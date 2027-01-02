import { Children, Fragment, isValidElement, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme';
import { Icon, type IconName } from './icon';
import { Press } from './press';
import { Text } from './text';

/** Rows that belong together on one rounded card, divided by thin lines, as in the iPhone settings. */
export function Group({ title, footer, children, inset = 16 }: { title?: string; footer?: string; children: ReactNode; inset?: number }) {
  const theme = useTheme();
  const rows = Children.toArray(children).filter(isValidElement);
  if (!rows.length) return null;
  return (
    <View>
      {title ? <GroupTitle>{title}</GroupTitle> : null}
      <View style={[styles.card, { backgroundColor: theme.card }]}>
        {rows.map((row, n) => (
          <Fragment key={row.key}>
            {n ? <View style={[styles.line, { marginLeft: inset, backgroundColor: theme.line }]} /> : null}
            {row}
          </Fragment>
        ))}
      </View>
      {footer ? (
        <Text variant="note" style={styles.footer}>
          {footer}
        </Text>
      ) : null}
    </View>
  );
}

export function GroupTitle({ children }: { children: string }) {
  return (
    <Text variant="sub" style={styles.title}>
      {children}
    </Text>
  );
}

/** A label with its value or control on the right. */
export function Line({ label, note, children }: { label: string; note?: string; children?: ReactNode }) {
  return (
    <View style={styles.row}>
      <View style={styles.words}>
        <Text>{label}</Text>
        {note ? <Text variant="note">{note}</Text> : null}
      </View>
      {children}
    </View>
  );
}

/** A row that does something, with a small coloured symbol. */
export function ActionLine(props: { icon?: IconName; color?: string; ink?: string; title: string; note?: string; disabled?: boolean; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Press label={[props.title, props.note].filter(Boolean).join(', ')} disabled={props.disabled} onPress={props.onPress} style={styles.row}>
      {props.icon ? (
        <View style={[styles.symbol, { backgroundColor: props.color ?? theme.soft }]}>
          <Icon name={props.icon} color={props.ink ?? theme.ink} size={18} />
        </View>
      ) : null}
      <View style={styles.words}>
        <Text>{props.title}</Text>
        {props.note ? <Text variant="note">{props.note}</Text> : null}
      </View>
      <Icon name="chevron" color={theme.muted} size={14} stroke={2.4} />
    </Press>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 24, borderCurve: 'continuous', overflow: 'hidden' },
  line: { height: StyleSheet.hairlineWidth, marginRight: 16 },
  title: { marginLeft: 16, marginBottom: 6 },
  footer: { marginHorizontal: 16, marginTop: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, paddingHorizontal: 16, paddingVertical: 8 },
  words: { flex: 1, minWidth: 0 },
  symbol: { width: 30, height: 30, borderRadius: 8, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
});
