import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/buttons';
import { ShelfPhoto } from '@/components/photo';
import { Press } from '@/components/press';
import { PhotoTile, Tag } from '@/components/rows';
import { Text } from '@/components/text';
import { PHOTOS } from '@/data/photos';
import type { Day } from '@/domain/dates';
import { urgencyOf } from '@/domain/freshness';
import { packShelves } from '@/domain/shelves';
import type { Item } from '@/domain/types';
import { describe, withAmount } from '@/hooks/describe';
import { nameOf, useLanguage, useStrings } from '@/hooks/use-strings';
import { finish } from '@/state/actions';
import { outlines, useTheme } from '@/theme';

type Shown = keyof typeof outlines;
const LEVELS: Shown[] = ['past', 'today', 'soon', 'later'];
const FRAME = 18;
const SHELF_HEIGHT = 112;
const MIN_SHELVES = 4;

/** The whole fridge at a glance: every product stands on a shelf, its outline shows how urgent it is. */
export function Shelves({ items, today }: { items: Item[]; today: Day }) {
  const theme = useTheme();
  const t = useStrings();
  const language = useLanguage();
  const router = useRouter();
  const [width, setWidth] = useState(0);
  const [filter, setFilter] = useState<Shown | null>(null);
  const [picked, setPicked] = useState<string | null>(null);

  const levelOf = (i: Item) => urgencyOf(i, today) as Shown;
  const counts = LEVELS.map((level) => ({ level, count: items.filter((i) => levelOf(i) === level).length }));
  const shown = counts.filter((c) => c.count > 0 || c.level !== 'past');
  const active = filter && counts.some((c) => c.level === filter && c.count > 0) ? filter : null;
  const chosen = items.find((i) => i.id === picked);
  const names = { past: t.filterPast, today: t.filterToday, soon: t.filterSoon, later: t.filterLater };

  const inner = width - FRAME * 2;
  const rows =
    width > 0
      ? packShelves(
          items.map((value) => {
            const size = value.photo.kind === 'set' ? PHOTOS[value.photo.key] : { width: 300, height: 300 };
            return { value, width: size.width, height: size.height };
          }),
          { width: inner, maxWidth: 104, maxHeight: 94, gap: 10, perShelf: 4 },
        )
      : [];
  const shelves = [...rows, ...Array(Math.max(0, MIN_SHELVES - rows.length)).fill([])] as typeof rows;

  return (
    <View>
      <View style={styles.filters}>
        {shown.map(({ level, count }) => {
          const on = active === level;
          return (
            <Press
              key={level}
              label={`${count} ${names[level]}`}
              accessibilityState={{ selected: on }}
              disabled={!count}
              hitSlop={{ top: 4, bottom: 4 }}
              onPress={() => setFilter(on ? null : level)}
              style={[styles.filter, { backgroundColor: on ? theme.fill : theme.soft }]}
            >
              <View style={[styles.dot, { borderColor: outlines[level] }]} />
              <Text variant="tag" color={on ? '#FFFFFF' : theme.ink} numberOfLines={1} maxFontSizeMultiplier={1.2}>
                {`${count} ${names[level]}`}
              </Text>
            </Press>
          );
        })}
      </View>
      <View style={styles.frame} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        <View style={styles.inside}>
          <View style={styles.shade} />
          {shelves.map((boxes, n) => (
            <View key={n}>
              <View style={styles.shelfSpace}>
                {boxes.map(({ value: item, x, width: w, height: h }) => {
                  const level = levelOf(item);
                  const { tag } = describe(item, today, t);
                  const name = nameOf(item, language);
                  const on = item.id === chosen?.id;
                  return (
                    <Press
                      key={item.id}
                      label={`${name}, ${tag}${item.quantity > 1 ? `, ${t.pieces(item.quantity)}` : ''}`}
                      accessibilityState={{ selected: on }}
                      onPress={() => setPicked(on ? null : item.id)}
                      style={{ position: 'absolute', left: x, bottom: -3, width: w, height: h }}
                    >
                      <View style={[{ opacity: active && level !== active ? 0.22 : 1 }, on ? styles.picked : null]}>
                        <ShelfPhoto photo={item.photo} width={w} height={h} outline={outlines[level]} />
                        {item.quantity > 1 ? (
                          <View style={styles.badge}>
                            <Text variant="tag" color="#FFFFFF" maxFontSizeMultiplier={1.1}>
                              {item.quantity}
                            </Text>
                          </View>
                        ) : null}
                      </View>
                    </Press>
                  );
                })}
              </View>
              <View style={styles.glass} />
              <View style={styles.glassEdge} />
            </View>
          ))}
          <View style={styles.floor} />
        </View>
      </View>
      {chosen ? <Chosen item={chosen} today={today} onOpen={() => router.push({ pathname: '/item/[id]', params: { id: chosen.id } })} /> : null}
    </View>
  );
}

function Chosen({ item, today, onOpen }: { item: Item; today: Day; onOpen: () => void }) {
  const theme = useTheme();
  const t = useStrings();
  const language = useLanguage();
  const name = nameOf(item, language);
  const { note, tag, colors } = describe(item, today, t);
  // Past-date products and several pieces need the full screen, where the safe choices are.
  const quick = item.quantity === 1 && urgencyOf(item, today) !== 'past';
  return (
    <View style={[styles.chosen, { backgroundColor: theme.tile }]} accessibilityLiveRegion="polite">
      <Press label={`${name}, ${tag}, ${withAmount(item, note, t)}`} onPress={onOpen} style={styles.chosenMain}>
        <PhotoTile photo={item.photo} />
        <View style={styles.chosenWords}>
          <Text>{name}</Text>
          <Text variant="note">{withAmount(item, note, t)}</Text>
        </View>
        <Tag text={tag} colors={colors} />
      </Press>
      {quick ? <Button icon="check" title={t.eaten} label={`${name}: ${t.eaten}`} onPress={() => finish(item, 1, 'eaten', today, name, t)} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 14, marginBottom: 12 },
  filter: { minHeight: 36, paddingHorizontal: 10, borderRadius: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  dot: { width: 12, height: 12, borderRadius: 6, borderWidth: 3, backgroundColor: '#FFFFFF' },
  frame: { borderRadius: 30, borderCurve: 'continuous', backgroundColor: '#0F5A43', padding: FRAME, overflow: 'hidden' },
  inside: { borderRadius: 14, backgroundColor: '#E6F3EC', overflow: 'hidden' },
  shade: { position: 'absolute', top: 0, bottom: 0, right: 0, width: '39%', backgroundColor: '#D6EADF' },
  shelfSpace: { height: SHELF_HEIGHT },
  glass: { height: 7, backgroundColor: '#FFFFFF' },
  glassEdge: { height: 7, backgroundColor: '#B7D6C7' },
  floor: { height: 14 },
  picked: { transform: [{ scale: 1.08 }], transformOrigin: 'bottom' },
  badge: { position: 'absolute', right: -6, top: -4, minWidth: 24, height: 24, borderRadius: 12, paddingHorizontal: 6, backgroundColor: '#13211B', alignItems: 'center', justifyContent: 'center' },
  chosen: { marginTop: 10, padding: 12, borderRadius: 24, borderCurve: 'continuous', gap: 12 },
  chosenMain: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  chosenWords: { flex: 1 },
});
