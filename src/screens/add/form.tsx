import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, FieldTitle, Segments, Stepper } from '@/components/buttons';
import { DateField } from '@/components/date-field';
import { DuplicateSheet } from '@/components/duplicate-sheet';
import { NoteField } from '@/components/note-field';
import { PhotoSheet } from '@/components/photo-sheet';
import { Press } from '@/components/press';
import { Tag } from '@/components/rows';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { WeightField } from '@/components/weight-field';
import { CUSTOM_DAYS, productById, soldByWeight } from '@/data/catalog';
import { addDays, daysBetween, type Day } from '@/domain/dates';
import { urgencyOf } from '@/domain/freshness';
import { dateKindOf, limitOf, MAX_LIMIT, setDate, setDateKind, setFrozenOn, setGrams, setLimit, setNote, setOpened, setPlace, setQuantity, type DateKind, type FormState } from '@/domain/form';
import { findDuplicate } from '@/domain/inventory';
import type { Item } from '@/domain/types';
import { nameOf, useLanguage, useStrings } from '@/hooks/use-strings';
import { useItems } from '@/state/store';
import { tags, useTheme } from '@/theme';

type Props = {
  start: Item;
  today: Day;
  editing?: boolean;
  onSave: (item: Item) => void;
  onSaveAndNext?: (item: Item) => void;
  onCancel: () => void;
};

/** Adding a product and correcting one use the same form. */
export function ProductForm({ start, today, editing, onSave, onSaveAndNext, onCancel }: Props) {
  const theme = useTheme();
  const t = useStrings();
  const language = useLanguage();
  const items = useItems();
  const [form, setForm] = useState<FormState>({ item: start, dateSet: !!editing });
  const [photoOpen, setPhotoOpen] = useState(false);
  const [duplicate, setDuplicate] = useState<{ twin: Item; then: (item: Item) => void } | null>(null);
  const { item } = form;

  const product = productById(item.productId);
  const suggestion = {
    fridgeDays: product ? (product.fridgeDays ?? CUSTOM_DAYS.fridge) : CUSTOM_DAYS.fridge,
    openedDays: product ? product.openedDays : CUSTOM_DAYS.opened,
    packaged: product ? product.packaged : true,
    dateType: product?.dateType ?? ('bestBefore' as const),
  };
  const freezerOnly = product?.fridgeDays === null;
  const frozen = item.place === 'freezer';
  const canOpen = suggestion.packaged && suggestion.openedDays !== null;
  const kind = dateKindOf(item, suggestion);
  const printed = !item.openedOn && kind !== 'none';
  const limited = !item.openedOn && kind === 'none';
  const limit = limitOf(item);
  const left = item.eatBy ? daysBetween(today, item.eatBy) : 0;
  const urgency = urgencyOf(item, today);

  const ready = { ...item, note: item.note?.trim() || null };
  const save = (then: (item: Item) => void) => {
    const twin = editing ? undefined : findDuplicate(items, ready);
    if (twin) setDuplicate({ twin, then });
    else then(ready);
  };

  const hint = frozen
    ? null
    : item.basis === 'opened' && suggestion.openedDays !== null
      ? t.hintOpened(suggestion.openedDays)
      : form.dateSet
        ? t.hintManual
        : printed
          ? t.hintPackage
          : t.hintEstimate;
  const ago = (['0', '1', '2'] as const).map((value) => ({ value, label: [t.todayCap, t.yesterdayCap, t.twoDaysAgo][Number(value)] }));
  const agoOf = (day: Day | null) => {
    const n = day ? daysBetween(day, today) : 0;
    return n >= 0 && n <= 2 ? (String(n) as '0' | '1' | '2') : null;
  };

  return (
    <>
      <Screen
        stage={item.photo}
        stageHeight={230}
        stageAction={<Button compact kind="card" icon="camera" title={t.changePhoto} onPress={() => setPhotoOpen(true)} />}
        footer={
          editing || !onSaveAndNext ? (
            <Button kind={frozen ? 'blue' : 'green'} title={editing ? t.save : t.addFinish} onPress={() => save(onSave)} />
          ) : (
            <View style={styles.two}>
              <Button kind="outline" title={t.addNext} onPress={() => save(onSaveAndNext)} style={styles.fill} />
              <Button kind={frozen ? 'blue' : 'green'} title={t.addFinish} onPress={() => save(onSave)} style={styles.fill} />
            </View>
          )
        }
      >
        <View style={styles.form}>
          <View>
            <View style={styles.title}>
              <Text variant="title" style={styles.fill}>
                {nameOf(item, language)}
              </Text>
              {frozen ? null : <Tag text={left < 0 ? t.relPast : left === 0 ? t.relToday : t.relIn(left)} colors={urgency === 'frozen' ? tags.frozen : tags[urgency]} />}
            </View>
            {hint ? <Text color={theme.muted}>{hint}</Text> : null}
          </View>

          {freezerOnly ? null : (
            <Segments
              title={t.where}
              value={item.place}
              onChange={(place) => setForm(setPlace(form, place, today, suggestion))}
              options={[
                { value: 'fridge', label: t.fridge },
                { value: 'freezer', label: t.freezer },
              ]}
            />
          )}

          {frozen ? (
            <>
              <Segments title={t.whenFrozen} options={ago} value={agoOf(item.frozenOn)} onChange={(v) => setForm(setFrozenOn(form, addDays(today, -Number(v))))} />
              <DateField label={t.inFreezerSince} value={item.frozenOn ?? today} today={today} onChange={(d) => setForm(setFrozenOn(form, d > today ? today : d))} />
              <View style={[styles.info, { backgroundColor: theme.cold }]}>
                <Text color={theme.onCold}>{t.hintFreezer}</Text>
              </View>
            </>
          ) : (
            <>
              {canOpen ? (
                <Segments
                  title={t.packaging}
                  value={item.openedOn ? 'opened' : 'closed'}
                  onChange={(v) => setForm(setOpened(form, v === 'opened' ? (item.openedOn ?? today) : null, suggestion))}
                  options={[
                    { value: 'closed', label: t.closed },
                    { value: 'opened', label: t.opened },
                  ]}
                />
              ) : null}
              {item.openedOn ? (
                <Segments title={t.whenOpened} options={ago} value={agoOf(item.openedOn)} onChange={(v) => setForm(setOpened(form, addDays(today, -Number(v)), suggestion))} />
              ) : null}
              {limited ? (
                <>
                  <Segments
                    title={t.limitTitle}
                    value={(['3', '7', '14', '30'] as const).find((v) => Number(v) === limit) ?? null}
                    onChange={(v) => setForm(setLimit(form, Number(v)))}
                    options={(['3', '7', '14', '30'] as const).map((value) => ({ value, label: t.limitDays(Number(value)) }))}
                  />
                  <View style={[styles.quantity, { backgroundColor: theme.card }]}>
                    <View style={styles.fill}>
                      <Text variant="note">{t.eatBy}</Text>
                      <Text variant="h3">{t.date(item.eatBy ?? today)}</Text>
                    </View>
                    <Stepper
                      value={t.limitDays(limit)}
                      label={t.limitTitle}
                      less={t.less}
                      more={t.more}
                      lessOff={limit <= 1}
                      moreOff={limit >= MAX_LIMIT}
                      onLess={() => setForm(setLimit(form, limit - 1))}
                      onMore={() => setForm(setLimit(form, limit + 1))}
                    />
                  </View>
                </>
              ) : (
                <DateField label={printed ? t.packageDate : t.eatBy} value={item.eatBy ?? today} today={today} onChange={(d) => setForm(setDate(form, d))} />
              )}
              {item.openedOn ? null : <DateKindChoice value={kind} onChange={(k) => setForm(setDateKind(form, k, suggestion))} />}
            </>
          )}

          <View style={[styles.quantity, { backgroundColor: theme.card }]}>
            <Text variant="strong" style={styles.fill}>
              {t.howMany}
            </Text>
            <Stepper
              value={String(item.quantity)}
              label={t.howMany}
              less={t.less}
              more={t.more}
              lessOff={item.quantity <= 1}
              moreOff={item.quantity >= 99}
              onLess={() => setForm(setQuantity(form, item.quantity - 1))}
              onMore={() => setForm(setQuantity(form, item.quantity + 1))}
            />
          </View>
          {item.grams || soldByWeight(item.productId) ? (
            <WeightField value={item.grams} each={item.quantity > 1} onChange={(grams) => setForm((f) => setGrams(f, grams))} />
          ) : null}
          <NoteField value={item.note} onChange={(note) => setForm((f) => setNote(f, note))} />
        </View>
      </Screen>
      {photoOpen ? (
        <PhotoSheet
          productId={item.productId}
          value={item.photo}
          onClose={() => setPhotoOpen(false)}
          onPick={(photo) => {
            setForm((f) => ({ ...f, item: { ...f.item, photo } }));
            setPhotoOpen(false);
          }}
        />
      ) : null}
      {duplicate ? (
        <DuplicateSheet twin={duplicate.twin} today={today} onMore={() => duplicate.then(ready)} onChange={() => setDuplicate(null)} onCancel={onCancel} />
      ) : null}
    </>
  );
}

/** The two printed wordings mean different things after the date, and loose food has no date at all. */
function DateKindChoice({ value, onChange }: { value: DateKind; onChange: (d: DateKind) => void }) {
  const theme = useTheme();
  const t = useStrings();
  const options = [
    { value: 'useBy' as const, label: t.useBy, examples: t.useByExamples },
    { value: 'bestBefore' as const, label: t.bestBefore, examples: t.bestBeforeExamples },
    { value: 'none' as const, label: t.noDate, examples: t.noDateExamples },
  ];
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={t.whichLabel}>
      <FieldTitle>{t.whichLabel}</FieldTitle>
      <View style={styles.types}>
        {options.map((o) => {
          const on = o.value === value;
          return (
            <Press
              key={o.value}
              label={`${o.label}, ${o.examples}`}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              onPress={() => onChange(o.value)}
              style={[styles.type, o.value === 'none' ? styles.wide : null, { backgroundColor: theme.card, borderColor: on ? theme.outline : 'transparent' }]}
            >
              <Text variant="strong">{o.label}</Text>
              <Text variant="note">{o.examples}</Text>
            </Press>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  form: { gap: 16 },
  title: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  two: { flexDirection: 'row', gap: 8 },
  info: { borderRadius: 24, paddingHorizontal: 18, paddingVertical: 14 },
  quantity: { flexDirection: 'row', alignItems: 'center', padding: 10, paddingLeft: 20, borderRadius: 32 },
  types: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  type: { flexGrow: 1, flexShrink: 1, flexBasis: '40%', borderRadius: 24, borderWidth: 3, paddingHorizontal: 14, paddingVertical: 12, gap: 2 },
  wide: { flexBasis: '100%' },
});
