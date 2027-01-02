import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Segments } from '@/components/buttons';
import { DateField } from '@/components/date-field';
import { DuplicateSheet } from '@/components/duplicate-sheet';
import { Group } from '@/components/group';
import { ProductHeader, Screen } from '@/components/screen';
import { WeightField } from '@/components/weight-field';
import { soldByWeight } from '@/data/catalog';
import { anotherPackage, inDays } from '@/domain/form';
import { findDuplicate } from '@/domain/inventory';
import type { Item } from '@/domain/types';
import { nameOf, useLanguage, useStrings } from '@/hooks/use-strings';
import { useToday } from '@/hooks/use-today';
import { addAll, newId } from '@/state/actions';
import { useItems } from '@/state/store';
import { Missing } from './missing';

/** Two milks with different dates: everything is copied except the date. */
export function AnotherPackage({ id }: { id: string }) {
  const t = useStrings();
  const language = useLanguage();
  const today = useToday();
  const router = useRouter();
  const items = useItems();
  const item = items.find((i) => i.id === id);
  const quick = inDays(today);
  const [date, setDate] = useState(quick.week);
  const [grams, setGrams] = useState(item?.grams ?? null);
  const [twin, setTwin] = useState<Item | null>(null);
  if (!item) return <Missing />;

  const add = () => {
    addAll([{ ...anotherPackage(item, newId(), date, today), grams }], t.msgAdded(nameOf(item, language)));
    router.dismissTo('/');
  };
  const value = date === quick.week ? 'week' : date === quick.twoWeeks ? 'twoWeeks' : date === quick.month ? 'month' : null;
  return (
    <>
      <Screen
        grouped
        back
        footer={
          <Button
            title={t.addToFridge}
            onPress={() => {
              const same = findDuplicate(items, { ...anotherPackage(item, 'new', date, today), grams });
              if (same) setTwin(same);
              else add();
            }}
          />
        }
      >
        <ProductHeader photo={item.photo} name={t.anotherTitle} note={`${nameOf(item, language)}. ${t.anotherText}`} />
        <View style={styles.fields}>
          <Segments
            title={t.newPackageDate}
            value={value}
            onChange={(v) => setDate(quick[v])}
            options={[
              { value: 'week', label: t.inWeek },
              { value: 'twoWeeks', label: t.inTwoWeeks },
              { value: 'month', label: t.inMonth },
            ]}
          />
          <Group>
            <DateField label={t.exactDate} value={date} today={today} onChange={setDate} />
            {item.grams || soldByWeight(item.productId) ? <WeightField value={grams} onChange={setGrams} /> : null}
          </Group>
        </View>
      </Screen>
      {twin ? <DuplicateSheet twin={twin} today={today} onMore={add} onChange={() => setTwin(null)} onCancel={() => router.dismissTo('/')} /> : null}
    </>
  );
}

const styles = StyleSheet.create({ fields: { gap: 20 } });
