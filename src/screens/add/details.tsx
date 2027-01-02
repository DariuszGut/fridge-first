import { useRouter } from 'expo-router';
import { useState } from 'react';
import { setPlace } from '@/domain/form';
import type { Item, Place } from '@/domain/types';
import { nameOf, useLanguage, useStrings } from '@/hooks/use-strings';
import { useGoBack } from '@/components/screen';
import { useToday } from '@/hooks/use-today';
import { addAll, draft } from '@/state/actions';
import { ProductForm } from './form';

export function AddDetails({ productId, name, place }: { productId: string | null; name: string | null; place: Place }) {
  const t = useStrings();
  const language = useLanguage();
  const today = useToday();
  const router = useRouter();
  const goBack = useGoBack();
  const [start] = useState(() => {
    const item = draft(productId, name, today);
    // Suggested days do not matter on the way into the freezer.
    return place === 'freezer' ? setPlace({ item, dateSet: false }, 'freezer', today, { fridgeDays: 0, openedDays: null, packaged: false, dateType: item.dateType }).item : item;
  });
  const add = (item: Item) => addAll([item], t.msgAdded(nameOf(item, language)));

  return (
    <ProductForm
      start={start}
      today={today}
      onSave={(item) => {
        add(item);
        router.dismissTo(item.place === 'freezer' ? '/freezer' : '/');
      }}
      onSaveAndNext={(item) => {
        add(item);
        goBack();
      }}
      onCancel={() => router.dismissTo('/')}
    />
  );
}
