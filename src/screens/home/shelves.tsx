import { useRouter } from 'expo-router';
import { useEffect, useEffectEvent, useRef, useState, type ComponentRef } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Button, RoundButton } from '@/components/buttons';
import { ShelfPhoto } from '@/components/photo';
import { Press } from '@/components/press';
import { PhotoTile, Tag } from '@/components/rows';
import { useReveal } from '@/components/screen';
import { Text } from '@/components/text';
import { PHOTOS } from '@/data/photos';
import type { Day } from '@/domain/dates';
import { daysLeft, urgencyOf } from '@/domain/freshness';
import { packFridge } from '@/domain/shelves';
import type { Item } from '@/domain/types';
import { describe, withAmount } from '@/hooks/describe';
import { nameOf, useLanguage, useStrings } from '@/hooks/use-strings';
import { finish } from '@/state/actions';
import { dismissToast } from '@/state/store';
import { outlines, useTheme } from '@/theme';

type Shown = keyof typeof outlines;
const LEVELS: Shown[] = ['past', 'today', 'soon', 'later'];
const FRAME = 12;
/** Free space between the products and the walls. */
const SIDE = 7;
const BOARD = 10;
const FLOOR = 14;
/** The title, the filters, the add button and the tab bar: the fridge fits between them without scrolling. */
const AROUND = 415;
const MIN_HEIGHT = 390;
const MAX_HEIGHT = 560;

/** Which product and which urgency are picked in the shelf view. */
export function useShelfPick(items: Item[], today: Day) {
  const [filter, setFilter] = useState<Shown | null>(null);
  const [picked, setId] = useState<string | null>(null);
  const setPicked = (id: string | null) => {
    // The card takes the place where messages appear.
    if (id) dismissToast();
    setId(id);
  };
  const active = filter && items.some((i) => urgencyOf(i, today) === filter) ? filter : null;
  const chosen = items.find((i) => i.id === picked) ?? null;
  const step = (by: 1 | -1) => {
    const pool = active ? items.filter((i) => urgencyOf(i, today) === active) : items;
    const at = pool.findIndex((i) => i.id === picked);
    setPicked(pool[(Math.max(at, by > 0 ? -1 : 0) + by + pool.length) % pool.length].id);
  };
  return { active, chosen, setFilter, setPicked, step };
}
export type ShelfPick = ReturnType<typeof useShelfPick>;

/** The whole fridge at a glance: every product stands on a shelf, its outline shows how urgent it is. */
export function Shelves({ items, today, pick }: { items: Item[]; today: Day; pick: ShelfPick }) {
  const { active, chosen, setFilter, setPicked } = pick;
  const theme = useTheme();
  const t = useStrings();
  const language = useLanguage();
  const window = useWindowDimensions();
  const reveal = useReveal();
  const frame = useRef<ComponentRef<typeof View>>(null);
  const [width, setWidth] = useState(0);

  const levelOf = (i: Item) => urgencyOf(i, today) as Shown;
  const counts = LEVELS.map((level) => ({ level, count: items.filter((i) => levelOf(i) === level).length }));
  const shown = counts.filter((c) => c.count > 0 || c.level !== 'past');
  const names = { past: t.filterPast, today: t.filterToday, soon: t.filterSoon, later: t.filterLater };

  const inner = width - FRAME * 2 - SIDE * 2;
  const fridge =
    width > 0
      ? packFridge(
          items.map((value) => {
            const size = value.photo.kind === 'set' ? PHOTOS[value.photo.key] : { width: 300, height: 300 };
            return { value, width: size.width, height: size.height };
          }),
          { width: inner, height: Math.max(MIN_HEIGHT, Math.min(MAX_HEIGHT, window.height - AROUND)), board: BOARD },
        )
      : null;
  const shelfOf = fridge?.shelves.findIndex((row) => row.some((b) => b.value.id === chosen?.id)) ?? -1;
  const pitch = fridge ? fridge.shelfHeight + BOARD : 0;
  const showShelf = useEffectEvent(() => {
    if (shelfOf < 0) return;
    frame.current?.measureInWindow((_x, y) => reveal(y + FRAME + shelfOf * pitch, y + FRAME + (shelfOf + 1) * pitch));
  });
  useEffect(() => showShelf(), [chosen?.id]);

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
      <View ref={frame} collapsable={false} style={styles.frame} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        <View style={styles.inside}>
          <View style={styles.shade} />
          {/* A tap next to the products puts the card away. */}
          <Pressable accessible={false} style={StyleSheet.absoluteFill} onPress={() => setPicked(null)} />
          {fridge?.shelves.map((boxes, n) => (
            <View key={n} collapsable={false} pointerEvents="box-none" style={shelfOf === n ? styles.front : null}>
              <View collapsable={false} pointerEvents="box-none" style={[styles.shelfSpace, { height: fridge.shelfHeight }]}>
                {boxes.map(({ value: item, x, width: w, height: h }, at) => {
                  const level = levelOf(item);
                  const { tag } = describe(item, today, t);
                  const name = nameOf(item, language);
                  const on = item.id === chosen?.id;
                  const dimmed = !!active && level !== active;
                  return (
                    <Press
                      key={item.id}
                      label={`${name}, ${tag}${item.quantity > 1 ? `, ${t.pieces(item.quantity)}` : ''}`}
                      accessibilityState={{ selected: on }}
                      hitSlop={{ top: fridge.shelfHeight - h }}
                      onPress={() => setPicked(on ? null : item.id)}
                      style={{ position: 'absolute', left: x, bottom: -2, width: w, height: h, zIndex: (on ? 1000 : dimmed ? 0 : 500) + boxes.length - at }}
                    >
                      <View style={[{ opacity: dimmed ? 0.22 : 1 }, on ? (fridge.crowded ? styles.pulledOut : styles.picked) : null]}>
                        <ShelfPhoto photo={item.photo} width={w} height={h} outline={outlines[level]} />
                        <Days left={daysLeft(item, today) ?? 0} color={outlines[level]} small={fridge.crowded} low={h < fridge.shelfHeight * 0.6} />
                        {item.quantity > 1 ? (
                          <View style={[styles.amount, fridge.crowded ? styles.amountSmall : null]}>
                            <Text maxFontSizeMultiplier={1} numberOfLines={1} style={fridge.crowded ? styles.digitsSmall : styles.digits} color="#13211B">
                              {`×${item.quantity}`}
                            </Text>
                          </View>
                        ) : null}
                      </View>
                    </Press>
                  );
                })}
              </View>
              <View pointerEvents="none" style={styles.glass} />
              <View pointerEvents="none" style={styles.glassEdge} />
            </View>
          ))}
          <View style={styles.floor} />
        </View>
      </View>
    </View>
  );
}

/** Days until the date; a product past its date gets a minus. Above a low product the circle sits higher, to keep the picture visible. */
function Days({ left, color, small, low }: { left: number; color: string; small: boolean; low: boolean }) {
  return (
    <View style={[styles.days, small ? styles.daysSmall : null, low ? { top: small ? -10 : -14 } : null, { borderColor: color }]}>
      <Text maxFontSizeMultiplier={1} numberOfLines={1} style={small ? styles.digitsSmall : styles.digits} color="#FFFFFF">
        {left > 99 ? '99+' : left < 0 ? `−${Math.min(-left, 99)}` : left}
      </Text>
    </View>
  );
}

/** What the picked product is: its name first, because small pictures are easy to mistake. */
export function PickedCard({ item, today, onStep }: { item: Item; today: Day; onStep?: (by: 1 | -1) => void }) {
  const router = useRouter();
  const onOpen = () => router.push({ pathname: '/item/[id]', params: { id: item.id } });
  const theme = useTheme();
  const t = useStrings();
  const language = useLanguage();
  const name = nameOf(item, language);
  const { note, tag, colors } = describe(item, today, t);
  // Past-date products and several pieces need the full screen, where the safe choices are.
  const quick = item.quantity === 1 && urgencyOf(item, today) !== 'past';
  return (
    <View style={[styles.chosen, { backgroundColor: theme.dark ? theme.card : theme.bg }]} accessibilityLiveRegion="polite">
      <Press label={`${name}, ${tag}, ${withAmount(item, note, t)}`} onPress={onOpen} style={styles.chosenMain}>
        <PhotoTile photo={item.photo} />
        <View style={styles.chosenWords}>
          <Text variant="h2" numberOfLines={2}>
            {name}
          </Text>
          <Text variant="note">{withAmount(item, note, t)}</Text>
        </View>
        <Tag text={tag} colors={colors} />
      </Press>
      <View style={styles.chosenActions}>
        {onStep ? <RoundButton icon="previous" kind="soft" size={40} label={t.previousProduct} onPress={() => onStep(-1)} /> : null}
        {quick ? (
          <Button icon="check" title={t.eaten} label={`${name}: ${t.eaten}`} style={styles.chosenButton} onPress={() => finish(item, 1, 'eaten', today, name, t)} />
        ) : (
          <Button kind="tinted" title={t.details} label={`${name}: ${t.details}`} style={styles.chosenButton} onPress={onOpen} />
        )}
        {onStep ? <RoundButton icon="chevron" kind="soft" size={40} label={t.nextProduct} onPress={() => onStep(1)} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 14, marginBottom: 12 },
  filter: { minHeight: 36, paddingHorizontal: 10, borderRadius: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  dot: { width: 12, height: 12, borderRadius: 6, borderWidth: 3, backgroundColor: '#FFFFFF' },
  frame: { borderRadius: 30, borderCurve: 'continuous', backgroundColor: '#0F5A43', padding: FRAME },
  inside: { borderRadius: 14, backgroundColor: '#E6F3EC' },
  shade: { position: 'absolute', top: 0, bottom: 0, right: 0, width: '39%', borderTopRightRadius: 14, borderBottomRightRadius: 14, backgroundColor: '#D6EADF' },
  front: { zIndex: 1 },
  shelfSpace: { marginHorizontal: SIDE },
  glass: { height: BOARD / 2, backgroundColor: '#FFFFFF' },
  glassEdge: { height: BOARD / 2, backgroundColor: '#B7D6C7' },
  floor: { height: FLOOR },
  picked: { transform: [{ scale: 1.15 }], transformOrigin: 'bottom' },
  pulledOut: { transform: [{ scale: 1.4 }], transformOrigin: 'bottom' },
  days: { position: 'absolute', right: -5, top: -5, minWidth: 22, height: 22, borderRadius: 11, borderWidth: 1.5, paddingHorizontal: 3, backgroundColor: '#13211B', alignItems: 'center', justifyContent: 'center' },
  daysSmall: { right: -2, top: -4, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 1 },
  amount: { position: 'absolute', right: -3, bottom: 3, height: 17, borderRadius: 6, paddingHorizontal: 4, backgroundColor: '#FFFFFF', justifyContent: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.3)' },
  amountSmall: { right: 0, height: 14, borderRadius: 5, paddingHorizontal: 2 },
  digits: { fontSize: 12, lineHeight: 15, fontWeight: '700', fontVariant: ['tabular-nums'] },
  digitsSmall: { fontSize: 10, lineHeight: 13, fontWeight: '700', fontVariant: ['tabular-nums'] },
  chosen: { padding: 12, borderRadius: 26, borderCurve: 'continuous', gap: 10, boxShadow: '0 6px 24px rgba(0,0,0,0.22)' },
  chosenActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  chosenButton: { flex: 1, minHeight: 44 },
  chosenMain: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  chosenWords: { flex: 1 },
});
