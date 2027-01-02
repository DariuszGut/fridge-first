import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { useEffect, useEffectEvent, useRef, useState, type ComponentRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Button, RoundButton } from '@/components/buttons';
import { Fridge, FridgeFronts } from '@/components/fridge';
import { StandingPhoto } from '@/components/photo';
import { Press } from '@/components/press';
import { PhotoTile, Tag } from '@/components/rows';
import { useReveal } from '@/components/screen';
import { Text } from '@/components/text';
import { spotOf } from '@/data/catalog';
import { sizeInFridge } from '@/data/photo-sizes';
import type { Day } from '@/domain/dates';
import { daysLeft, urgencyOf } from '@/domain/freshness';
import { arrange, FRIDGE } from '@/domain/shelves';
import { SPOTS, type Item } from '@/domain/types';
import { describe, withAmount } from '@/hooks/describe';
import { nameOf, useLanguage, useStrings } from '@/hooks/use-strings';
import { finish } from '@/state/actions';
import { dismissToast } from '@/state/store';
import { outlines, useTheme } from '@/theme';

type Shown = keyof typeof outlines;
const LEVELS: Shown[] = ['past', 'today', 'soon', 'later'];

/** From the top shelf to the door, in the order they were added, so a product keeps its place from day to day. */
export const byPlace = (items: Item[]) =>
  [...items].sort((a, b) => SPOTS.indexOf(spotOf(a)) - SPOTS.indexOf(spotOf(b)) || a.addedOn.localeCompare(b.addedOn));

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

/** The whole fridge at a glance: every product stands where it really lies, and the urgent ones are outlined. */
export function Shelves({ items, today, pick }: { items: Item[]; today: Day; pick: ShelfPick }) {
  const { active, chosen, setFilter, setPicked } = pick;
  const theme = useTheme();
  const t = useStrings();
  const language = useLanguage();
  const reveal = useReveal();
  const frame = useRef<ComponentRef<typeof View>>(null);

  const levelOf = (i: Item) => urgencyOf(i, today) as Shown;
  const counts = LEVELS.map((level) => ({ level, count: items.filter((i) => levelOf(i) === level).length }));
  const shown = counts.filter((c) => c.count > 0 || c.level !== 'past');
  const names = { past: t.filterPast, today: t.filterToday, soon: t.filterSoon, later: t.filterLater };

  const boxes = arrange(items.map((value) => ({ value, spot: spotOf(value), ...sizeInFridge(value.photo.kind === 'set' ? value.photo.key : null) })));
  const front = boxes.find((b) => b.value.id === chosen?.id);
  const showChosen = useEffectEvent(() => {
    if (!front) return;
    frame.current?.measureInWindow((_x, y, width) => {
      const scale = width / FRIDGE.width;
      reveal(y + (front.bottom - front.height - 20) * scale, y + (front.bottom + 10) * scale);
    });
  });
  useEffect(() => showChosen(), [chosen?.id]);

  const faded = (i: Item) => !!active && levelOf(i) !== active;
  const outlineOf = (i: Item) => (levelOf(i) === 'later' ? null : outlines[levelOf(i)]);
  const place = (b: (typeof boxes)[number], scale: number) => ({
    position: 'absolute' as const,
    left: b.x * scale,
    top: (b.bottom - b.height) * scale,
    width: b.width * scale,
    height: b.height * scale,
  });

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
      {/* Everything is drawn in this order, without zIndex: on the iPhone that leaks out of nested views. */}
      <Fridge ref={frame}>
        {(scale) => (
          <>
            {/* A tap next to the products puts the card away. */}
            <Pressable accessible={false} style={StyleSheet.absoluteFill} onPress={() => setPicked(null)} />
            {boxes.map((b) => {
              const item = b.value;
              const on = item.id === chosen?.id;
              const { tag } = describe(item, today, t);
              const label = [nameOf(item, language), tag, item.quantity > 1 ? t.pieces(item.quantity) : null, t.spots[spotOf(item)]].filter(Boolean).join(', ');
              return (
                <Press key={item.id} label={label} accessibilityState={{ selected: on }} hitSlop={{ top: 8 }} onPress={() => setPicked(on ? null : item.id)} style={place(b, scale)}>
                  <View style={{ opacity: faded(item) ? 0.2 : 1 }}>
                    <Image source={require('@/assets/fridge/shadow.webp')} style={[styles.ground, { bottom: -3 * scale, height: 7 * scale }]} contentFit="fill" accessible={false} alt="" />
                    <StandingPhoto photo={item.photo} width={b.width * scale} height={b.height * scale} outline={outlineOf(item)} />
                  </View>
                </Press>
              );
            })}
            <FridgeFronts />
            <View pointerEvents="none" style={StyleSheet.absoluteFill}>
              {boxes.map((b) =>
                b.value.id === chosen?.id || faded(b.value) ? null : (
                  <View key={b.value.id} style={place(b, scale)}>
                    <Marks item={b.value} color={outlines[levelOf(b.value)]} crowded={b.crowded} left={b.crowded && !b.behind} days={daysLeft(b.value, today) ?? 0} low={b.height < 40} />
                  </View>
                ),
              )}
              {front ? (
                <View style={[place(front, scale), { transform: [{ scale: front.crowded ? 1.5 : 1.25 }], transformOrigin: 'bottom' }]}>
                  <StandingPhoto photo={front.value.photo} width={front.width * scale} height={front.height * scale} outline={outlines[levelOf(front.value)]} />
                  <Marks item={front.value} days={daysLeft(front.value, today) ?? 0} color={outlines[levelOf(front.value)]} crowded={false} low={front.height < 40} />
                </View>
              ) : null}
            </View>
          </>
        )}
      </Fridge>
    </View>
  );
}

/** Days until the date and the number of pieces. Where products stand close together, only urgent ones keep their days. */
function Marks({ item, days, color, crowded, left, low }: { item: Item; days: number; color: string; crowded: boolean; left?: boolean; low: boolean }) {
  return (
    <>
      {crowded && color === outlines.later ? null : <Days left={days} color={color} small={crowded} low={low} onLeft={left} />}
      {item.quantity > 1 && !crowded ? (
        <View style={styles.amount}>
          <Text maxFontSizeMultiplier={1} numberOfLines={1} style={styles.digits} color="#13211B">
            {`×${item.quantity}`}
          </Text>
        </View>
      ) : null}
    </>
  );
}

/** Days until the date; a product past its date gets a minus. Above a low product the circle sits higher, to keep the picture visible. */
function Days({ left, color, small, low, onLeft }: { left: number; color: string; small: boolean; low: boolean; onLeft?: boolean }) {
  return (
    <View style={[styles.days, small ? styles.daysSmall : null, low ? { top: -10 } : null, onLeft ? styles.daysLeft : null, { borderColor: color }]}>
      <Text maxFontSizeMultiplier={1} numberOfLines={1} style={small ? styles.digitsSmall : styles.digits} color="#FFFFFF">
        {left > 99 ? '99+' : left < 0 ? `−${Math.min(-left, 99)}` : left}
      </Text>
    </View>
  );
}

/** What the picked product is: its name first, because small pictures are easy to mistake,
 * then the person's own note. The place is left out: the fridge above already shows it. */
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
      <Press label={[name, tag, item.note, withAmount(item, note, t)].filter(Boolean).join(', ')} onPress={onOpen} style={styles.chosenMain}>
        <PhotoTile photo={item.photo} />
        <View style={styles.chosenWords}>
          <Text variant="h2" numberOfLines={2}>
            {name}
          </Text>
          {item.note ? (
            <Text variant="sub" color={theme.ink} numberOfLines={2}>
              {item.note}
            </Text>
          ) : null}
          <Text variant="note" numberOfLines={2}>
            {withAmount(item, note, t)}
          </Text>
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
  ground: { position: 'absolute', left: -3, right: -3 },
  days: { position: 'absolute', right: -5, top: -5, minWidth: 19, height: 19, borderRadius: 9.5, borderWidth: 1.5, paddingHorizontal: 2, backgroundColor: '#13211B', alignItems: 'center', justifyContent: 'center' },
  /** In front of another row: the mark of the product behind is on the right. */
  daysLeft: { right: 'auto', left: -5 },
  daysSmall: { right: -2, top: -4, minWidth: 17, height: 17, borderRadius: 8.5, paddingHorizontal: 1 },
  amount: { position: 'absolute', right: -3, bottom: 3, height: 17, borderRadius: 6, paddingHorizontal: 4, backgroundColor: '#FFFFFF', justifyContent: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.3)' },
  digits: { fontSize: 11, lineHeight: 14, fontWeight: '700', fontVariant: ['tabular-nums'] },
  digitsSmall: { fontSize: 10, lineHeight: 13, fontWeight: '700', fontVariant: ['tabular-nums'] },
  chosen: { padding: 12, borderRadius: 26, borderCurve: 'continuous', gap: 10, boxShadow: '0 6px 24px rgba(0,0,0,0.22)' },
  chosenActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  chosenButton: { flex: 1, minHeight: 44 },
  chosenMain: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  chosenWords: { flex: 1 },
});
