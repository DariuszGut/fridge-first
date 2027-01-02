import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { spotOf } from '@/data/catalog';
import type { Day } from '@/domain/dates';
import type { Item, Photo as PhotoValue } from '@/domain/types';
import { describe, withAmount } from '@/hooks/describe';
import { nameOf, useLanguage, useStrings } from '@/hooks/use-strings';
import { useTheme } from '@/theme';
import { Photo } from './photo';
import { Press } from './press';
import { Text } from './text';

export function Tag({ text, colors }: { text: string; colors: { bg: string; ink: string } }) {
  const theme = useTheme();
  // The black "past its date" tag would vanish on a dark card.
  const flip = theme.dark && colors.bg === '#13211B';
  return (
    <View style={[styles.tag, { backgroundColor: flip ? theme.strong : colors.bg }]}>
      <Text variant="tag" color={flip ? theme.onStrong : colors.ink} numberOfLines={1}>
        {text}
      </Text>
    </View>
  );
}

export function PhotoTile({ photo, cold, size = 60, color }: { photo: PhotoValue; cold?: boolean; size?: number; color?: string }) {
  const theme = useTheme();
  return (
    <View style={[styles.tile, { width: size, height: size, borderRadius: size * 0.24, backgroundColor: color ? color : cold ? theme.coldTile : theme.tile }]}>
      <Photo photo={photo} size={size * 0.86} />
    </View>
  );
}

/** One line of a list as in the App Store: picture, up to four short lines of text and a small button or tag. */
export function Row(props: {
  photo: PhotoValue;
  /** A short line above the name, for what matters most. */
  over?: string;
  name: string;
  note?: string;
  extra?: string | null;
  cold?: boolean;
  last?: boolean;
  onPress?: () => void;
  label?: string;
  right?: ReactNode;
}) {
  const theme = useTheme();
  const main = (
    <>
      <PhotoTile photo={props.photo} cold={props.cold} />
      <View style={styles.words}>
        {props.over ? (
          <Text variant="tag" color={theme.danger}>
            {props.over}
          </Text>
        ) : null}
        <Text>{props.name}</Text>
        {props.note ? <Text variant="note">{props.note}</Text> : null}
        {props.extra ? (
          <Text variant="note" numberOfLines={1} color={theme.ink}>
            {props.extra}
          </Text>
        ) : null}
      </View>
    </>
  );
  return (
    <View style={styles.row}>
      {props.onPress ? (
        <Press label={props.label ?? [props.name, props.over, props.note, props.extra].filter(Boolean).join(', ')} onPress={props.onPress} style={styles.main}>
          {main}
        </Press>
      ) : (
        <View style={styles.main}>{main}</View>
      )}
      {props.right}
      {props.last ? null : <View style={[styles.line, { backgroundColor: theme.line }]} />}
    </View>
  );
}

/** `where` adds the place in the fridge, for finding a product. */
export function ItemRow({ item, today, last, where, onPress }: { item: Item; today: Day; last?: boolean; where?: boolean; onPress: () => void }) {
  const t = useStrings();
  const language = useLanguage();
  const { note, tag, colors } = describe(item, today, t);
  const name = nameOf(item, language);
  const fullNote = withAmount(item, note, t);
  const extra = [where && item.place === 'fridge' ? t.spots[spotOf(item)] : null, item.note].filter(Boolean).join(', ') || null;
  return (
    <Row
      photo={item.photo}
      cold={item.place === 'freezer'}
      name={name}
      note={fullNote}
      extra={extra}
      last={last}
      label={[name, tag, fullNote, extra].filter(Boolean).join(', ')}
      onPress={onPress}
      right={<Tag text={tag} colors={colors} />}
    />
  );
}

export function SectionTitle({ title, note }: { title: string; note?: string }) {
  return (
    <View style={styles.section}>
      <Text variant="h2">{title}</Text>
      {note ? <Text variant="sub">{note}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 13 },
  tile: { alignItems: 'center', justifyContent: 'center', borderCurve: 'continuous' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 76, paddingVertical: 8 },
  words: { flex: 1, minWidth: 0 },
  line: { position: 'absolute', left: 72, right: 0, bottom: 0, height: StyleSheet.hairlineWidth },
  section: { marginTop: 24, marginBottom: 4 },
});
