import { getLocales } from 'expo-localization';
import { productById } from '@/data/catalog';
import type { Item } from '@/domain/types';
import { STRINGS, type Language, type Strings } from '@/i18n/strings';
import { useSettings } from '@/state/store';

/** Polish on Polish phones, English everywhere else. */
export function phoneLanguage(): Language {
  return getLocales()[0]?.languageCode === 'pl' ? 'pl' : 'en';
}

export function useLanguage(): Language {
  return useSettings().language ?? phoneLanguage();
}

export function useStrings(): Strings {
  return STRINGS[useLanguage()];
}

export function nameOf(item: Pick<Item, 'productId' | 'name'>, language: Language): string {
  return item.name ?? productById(item.productId)?.label[language] ?? '';
}
