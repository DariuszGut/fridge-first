import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Stepper } from '@/components/buttons';
import { Icon, type IconName } from '@/components/icon';
import { Photo } from '@/components/photo';
import { Press } from '@/components/press';
import { Tag } from '@/components/rows';
import { Screen, useGoBack } from '@/components/screen';
import { Text } from '@/components/text';
import { daysBetween, type Day } from '@/domain/dates';
import { daysLeft, urgencyOf } from '@/domain/freshness';
import type { Item, Outcome } from '@/domain/types';
import { describe, frozenFor, withAmount } from '@/hooks/describe';
import { nameOf, useLanguage, useStrings } from '@/hooks/use-strings';
import { useToday } from '@/hooks/use-today';
import { finish, freeze, open, openedDaysOf, stillGood } from '@/state/actions';
import { useItems } from '@/state/store';
import { brand, useTheme } from '@/theme';
import { Missing } from './missing';
import { Timeline } from './timeline';

/** Up to this many pieces are shown as pictures to tap; more use a counter. */
const MAX_TILES = 8;

export function ItemDetails({ id }: { id: string }) {
  const item = useItems().find((i) => i.id === id);
  return item ? <Details key={`${item.id}/${item.quantity}`} item={item} /> : <Missing />;
}

function Details({ item }: { item: Item }) {
  const theme = useTheme();
  const t = useStrings();
  const language = useLanguage();
  const today = useToday();
  const router = useRouter();
  const goBack = useGoBack();
  const [picked, setPicked] = useState<number[]>([0]);
  const count = item.quantity === 1 ? 1 : picked.length;

  const name = nameOf(item, language);
  const urgency = urgencyOf(item, today);
  const left = daysLeft(item, today) ?? 0;
  const { note, tag, colors } = describe(item, today, t);
  const frozen = urgency === 'frozen';
  const past = urgency === 'past';
  const unsafe = past && item.dateType === 'useBy';
  const openedDays = openedDaysOf(item);
  const canOpen = !frozen && !past && !item.openedOn && openedDays !== null;

  const end = (outcome: Outcome) => {
    finish(item, count, outcome, today, name, t);
    if (count === item.quantity) goBack();
  };
  const withCount = (word: string) => (item.quantity > 1 && count > 0 ? `${word} (${count})` : word);

  const wasted = <Button kind={unsafe ? 'strong' : 'outline'} title={withCount(t.wasted)} disabled={!count} onPress={() => end('wasted')} style={styles.fill} />;
  const footer = frozen ? (
    <Button kind="blue" icon="check" title={withCount(t.takenOut)} disabled={!count} onPress={() => end('takenOut')} />
  ) : (
    <View style={styles.two}>
      {wasted}
      {unsafe ? null : past ? (
        <Button
          title={t.stillGood}
          onPress={() => {
            stillGood(item, today, t);
            goBack();
          }}
          style={styles.fill}
        />
      ) : (
        <Button kind="strong" icon="check" title={withCount(t.eaten)} disabled={!count} onPress={() => end('eaten')} style={styles.fill} />
      )}
    </View>
  );

  return (
    <Screen stage={item.photo} footer={footer}>
      <View style={styles.title}>
        <Text variant="title" style={styles.fill}>
          {name}
        </Text>
        {frozen ? null : <Tag text={urgency === 'today' ? t.eatToday : tag} colors={colors} />}
      </View>
      <Text color={theme.muted}>{withAmount(item, past ? t.daysPast(-left) : note, t)}</Text>

      <View style={styles.body}>
        {frozen ? <Frozen item={item} today={today} /> : null}
        {past ? <PastNote item={item} unsafe={unsafe} /> : null}
        {!past && !frozen && item.basis === 'opened' && item.openedOn && item.eatBy && !item.recheckOn ? (
          <Timeline openedOn={item.openedOn} eatBy={item.eatBy} today={today} />
        ) : null}

        {item.quantity > 1 ? <Pieces item={item} picked={picked} onChange={setPicked} /> : null}

        {!frozen && item.eatBy ? (
          <View style={[styles.date, { backgroundColor: theme.card }]}>
            <View style={styles.fill}>
              <Text variant="note">{item.basis === 'package' ? (item.dateType === 'useBy' ? t.useBy : t.bestBefore) : t.eatBy}</Text>
              <Text variant="h3">{t.fullDate(item.eatBy)}</Text>
            </View>
            <Button compact kind="soft" title={past ? t.fix : t.change} onPress={() => router.push({ pathname: '/item/[id]/edit', params: { id: item.id } })} />
          </View>
        ) : null}
        {!frozen && !past && item.basis !== 'package' ? (
          <Text variant="note" style={styles.hint}>
            {t.estimateHint}
          </Text>
        ) : null}

        {item.note ? (
          <View style={[styles.note, { backgroundColor: theme.card }]}>
            <Text variant="note">{t.noteTitle}</Text>
            <Text>{item.note}</Text>
          </View>
        ) : null}

        {canOpen ? (
          <Action icon="open" color={brand.lime} ink={brand.ink} title={withCount(t.openToday)} note={t.openTodayHint(openedDays)} disabled={!count} onPress={() => open(item, count, today, t)} />
        ) : null}
        {!frozen && !past ? (
          <Action
            icon="freezer"
            color={theme.cold}
            ink={theme.onCold}
            title={withCount(t.moveToFreezer)}
            note={t.moveToFreezerHint}
            disabled={!count}
            onPress={() => {
              freeze(item, count, today, t);
              if (count === item.quantity) goBack();
            }}
          />
        ) : null}
        {!past ? (
          <Action
            icon="copy"
            color={theme.soft}
            ink={theme.ink}
            title={t.anotherDate}
            onPress={() => router.push({ pathname: '/item/[id]/another', params: { id: item.id } })}
          />
        ) : null}
        {frozen ? <Button kind="card" title={t.change} onPress={() => router.push({ pathname: '/item/[id]/edit', params: { id: item.id } })} /> : null}
      </View>
    </Screen>
  );
}

function Frozen({ item, today }: { item: Item; today: Day }) {
  const t = useStrings();
  const since = item.frozenOn ?? item.addedOn;
  return (
    <View style={[styles.panel, { backgroundColor: brand.blue }]}>
      <Text variant="note" color={brand.onBlueMuted}>
        {t.inFreezerSince}
      </Text>
      <Text variant="h2" color={brand.white}>
        {t.fullDate(since)}
      </Text>
      <Text color={brand.onBlueMuted}>{daysBetween(since, today) > 0 ? `${frozenFor(item, today, t)}, ${t.noDueDate}` : t.noDueDate}</Text>
    </View>
  );
}

function PastNote({ item, unsafe }: { item: Item; unsafe: boolean }) {
  const theme = useTheme();
  const t = useStrings();
  const opened = item.basis === 'opened';
  const limit = item.basis === 'limit' || item.basis === 'estimate';
  const [title, text] = !unsafe
    ? [t.pastBestTitle, limit ? t.pastLimitBestText : t.pastBestText]
    : limit
      ? [t.pastLimitTitle, t.pastLimitText]
      : opened ? [t.pastOpenedTitle, t.pastOpenedText] : [t.pastUseByTitle, t.pastUseByText];
  const ink = unsafe ? theme.onStrong : brand.ink;
  return (
    <View style={[styles.panel, { backgroundColor: unsafe ? theme.strong : '#FFD267' }]}>
      <Text variant="h2" color={ink}>
        {title}
      </Text>
      <Text color={ink}>{text}</Text>
    </View>
  );
}

function Pieces({ item, picked, onChange }: { item: Item; picked: number[]; onChange: (p: number[]) => void }) {
  const theme = useTheme();
  const t = useStrings();
  const all = Array.from({ length: item.quantity }, (_, n) => n);
  return (
    <View style={[styles.pieces, { backgroundColor: theme.card }]}>
      <View style={styles.title}>
        <Text variant="h3" style={styles.fill}>
          {t.piecesLeft(item.quantity)}
        </Text>
        {item.quantity > MAX_TILES ? (
          <Stepper
            value={String(picked.length)}
            label={t.howMany}
            less={t.less}
            more={t.more}
            lessOff={picked.length <= 1}
            moreOff={picked.length >= item.quantity}
            onLess={() => onChange(all.slice(0, picked.length - 1))}
            onMore={() => onChange(all.slice(0, picked.length + 1))}
          />
        ) : null}
      </View>
      {item.quantity <= MAX_TILES ? (
        <View style={styles.tiles}>
          {all.map((n) => {
            const on = picked.includes(n);
            return (
              <Press
                key={n}
                label={t.piece(n + 1)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                onPress={() => onChange(on ? picked.filter((p) => p !== n) : [...picked, n])}
                style={[styles.piece, { backgroundColor: theme.tile, borderColor: on ? theme.outline : 'transparent' }]}
              >
                <Photo photo={item.photo} size={56} />
                {on ? (
                  <View style={styles.tick}>
                    <Icon name="check" color={brand.ink} size={14} stroke={3} />
                  </View>
                ) : null}
              </Press>
            );
          })}
        </View>
      ) : null}
      <Text variant="note">{t.piecesHint}</Text>
    </View>
  );
}

function Action(props: { icon: IconName; color: string; ink: string; title: string; note?: string; disabled?: boolean; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Press label={[props.title, props.note].filter(Boolean).join(', ')} disabled={props.disabled} onPress={props.onPress} style={[styles.actionRow, { backgroundColor: theme.card }]}>
      <View style={[styles.actionIcon, { backgroundColor: props.color }]}>
        <Icon name={props.icon} color={props.ink} />
      </View>
      <View style={styles.fill}>
        <Text variant="h3">{props.title}</Text>
        {props.note ? <Text variant="note">{props.note}</Text> : null}
      </View>
      <Icon name="chevron" color={theme.muted} size={18} />
    </Press>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  title: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  two: { flexDirection: 'row', gap: 10 },
  body: { marginTop: 14, gap: 8 },
  panel: { borderRadius: 28, paddingHorizontal: 18, paddingVertical: 16, gap: 4 },
  date: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 32, padding: 9, paddingLeft: 18 },
  note: { borderRadius: 28, paddingHorizontal: 18, paddingVertical: 14, gap: 2 },
  hint: { marginHorizontal: 4, marginBottom: 4 },
  pieces: { borderRadius: 28, padding: 14, gap: 12 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  piece: { width: 72, height: 76, borderRadius: 20, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
  tick: { position: 'absolute', right: -4, top: -4, width: 24, height: 24, borderRadius: 12, backgroundColor: brand.lime, alignItems: 'center', justifyContent: 'center' },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 32, padding: 10, paddingRight: 18 },
  actionIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
});
