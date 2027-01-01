import raw from '../../data/shelf_life.json';
import type { DateType } from '@/domain/types';
import type { PhotoKey } from './photos';

export type Category = 'dairy' | 'meat' | 'fish' | 'vegetables' | 'fruit' | 'other' | 'leftovers' | 'frozen';

export type Product = {
  id: string;
  label: { en: string; pl: string };
  category: Category;
  dateType: DateType;
  /** Usually sold in a package with a printed date. */
  packaged: boolean;
  /** Estimated days in the fridge from the day it was put in; null for freezer-only products. */
  fridgeDays: number | null;
  /** Estimated days after opening; null when opening makes no difference. */
  openedDays: number | null;
  photos: PhotoKey[];
  aliases: string[];
};

type RawProduct = {
  label: { en: string; pl: string };
  category: string;
  date_type: string;
  packaged: boolean;
  fridge_days: number | null;
  opened_days: number | null;
  photos: string[];
  aliases?: string[];
};

export const PRODUCTS: Product[] = Object.entries(raw as Record<string, RawProduct>).map(([id, p]) => ({
  id,
  label: p.label,
  category: p.category as Category,
  dateType: p.date_type === 'use_by' ? 'useBy' : 'bestBefore',
  packaged: p.packaged,
  fridgeDays: p.fridge_days,
  openedDays: p.opened_days,
  photos: p.photos as PhotoKey[],
  aliases: p.aliases ?? [],
}));

const BY_ID = new Map(PRODUCTS.map((p) => [p.id, p]));

export function productById(id: string | null | undefined): Product | undefined {
  return id ? BY_ID.get(id) : undefined;
}

/** Meat and fish are sold by weight; products the person named themselves may be too. */
export function soldByWeight(id: string | null): boolean {
  const product = productById(id);
  return !product || product.category === 'meat' || product.category === 'fish';
}

/** Shown before the person has added anything of their own. */
export const POPULAR = ['milk', 'eggs', 'butter', 'yogurt', 'ham', 'cheese', 'tomatoes', 'carrots', 'spinach', 'chicken', 'mozzarella', 'leftovers'];

/** Used for products the person names themselves. */
export const CUSTOM_DAYS = { fridge: 5, opened: 3 };
