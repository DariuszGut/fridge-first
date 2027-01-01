import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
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

export function PhotoTile({ photo, cold, size = 60 }: { photo: PhotoValue; cold?: boolean; size?: number }) {
  const theme = useTheme();
  return (
    <View style={[styles.tile, { width: size, height: size, borderRadius: size * 0.3, backgroundColor: cold ? theme.coldTile : theme.tile }]}>
      <Photo photo={photo} size={size - 8} />
    </View>
  );
}

/** Photo, name, a short note and whatever belongs on the right. */
export function Row(props: { photo: PhotoValue; name: string; note?: string; cold?: boolean; onPress?: () => void; label?: string; right?: ReactNode }) {
  const theme = useTheme();
  const main = (
    <>
      <PhotoTile photo={props.photo} cold={props.cold} />
      <View style={styles.words}>
        <Text variant="name">{props.name}</Text>
        {props.note ? <Text variant="note">{props.note}</Text> : null}
      </View>
    </>
  );
  return (
    <View style={[styles.row, { backgroundColor: theme.card }]}>
      {props.onPress ? (
        <Press label={props.label ?? [props.name, props.note].filter(Boolean).join(', ')} onPress={props.onPress} style={styles.main}>
          {main}
        </Press>
      ) : (
        <View style={styles.main}>{main}</View>
      )}
      {props.right}
    </View>
  );
}

export function ItemRow({ item, today, onPress }: { item: Item; today: Day; onPress: () => void }) {
  const theme = useTheme();
  const t = useStrings();
  const language = useLanguage();
  const { note, tag, colors } = describe(item, today, t);
  const name = nameOf(item, language);
  const fullNote = withAmount(item, note, t);
  return (
    <Press label={[name, tag, fullNote, item.note].filter(Boolean).join(', ')} onPress={onPress} style={[styles.row, { backgroundColor: theme.card }]}>
      <PhotoTile photo={item.photo} cold={item.place === 'freezer'} />
      <View style={styles.words}>
        <Text variant="name">{name}</Text>
        <Text variant="note">{fullNote}</Text>
        {item.note ? (
          <Text variant="note" numberOfLines={1} color={theme.ink}>
            {item.note}
          </Text>
        ) : null}
      </View>
      <Tag text={tag} colors={colors} />
    </Press>
  );
}

const styles = StyleSheet.create({
  tag: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 16 },
  tile: { alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, paddingRight: 14, borderRadius: 24, minHeight: 76 },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  words: { flex: 1, minWidth: 0 },
});
