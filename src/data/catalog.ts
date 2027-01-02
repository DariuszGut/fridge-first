import raw from '../../data/shelf_life.json';
import type { DateType, Place, Spot } from '@/domain/types';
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
  /** Where it usually lies in the fridge. */
  spot: Spot;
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
  spot?: string;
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
  spot: (p.spot ?? 'middle') as Spot,
  photos: p.photos as PhotoKey[],
  aliases: p.aliases ?? [],
}));

const BY_ID = new Map(PRODUCTS.map((p) => [p.id, p]));

export function productById(id: string | null | undefined): Product | undefined {
  return id ? BY_ID.get(id) : undefined;
}

/** The place the person chose, or the usual one for this product. */
export function spotOf(item: { productId: string | null; spot: Spot | null }): Spot {
  return item.spot ?? productById(item.productId)?.spot ?? 'middle';
}

/** Meat and fish are sold by weight; products the person named themselves may be too. */
export function soldByWeight(id: string | null): boolean {
  const product = productById(id);
  return !product || product.category === 'meat' || product.category === 'fish';
}

export type GroupId = 'fruit' | 'vegetables' | 'meat' | 'dairy' | 'meals' | 'frozen' | 'other';

/** The categories shown when adding, in order. Every `Category` belongs to exactly one of them. */
const GROUPS: { id: GroupId; categories: Category[] }[] = [
  { id: 'fruit', categories: ['fruit'] },
  { id: 'vegetables', categories: ['vegetables'] },
  { id: 'meat', categories: ['meat', 'fish'] },
  { id: 'dairy', categories: ['dairy'] },
  { id: 'meals', categories: ['leftovers'] },
  { id: 'frozen', categories: ['frozen'] },
  { id: 'other', categories: ['other'] },
];

export const GROUP_IDS = GROUPS.map((g) => g.id);

/** The category of a product; the ones people name themselves go to "other". */
export function groupOf(productId: string | null): GroupId {
  const category = productById(productId)?.category;
  return GROUPS.find((g) => category && g.categories.includes(category))?.id ?? 'other';
}

/** Products by category, in alphabetical order; frozen food comes first when filling the freezer. */
export function productGroups(language: 'en' | 'pl', place: Place): { id: GroupId; products: Product[] }[] {
  const groups = GROUPS.map(({ id, categories }) => ({
    id,
    products: PRODUCTS.filter((p) => categories.includes(p.category)).sort((a, b) => a.label[language].localeCompare(b.label[language], language)),
  }));
  return place === 'freezer' ? [...groups.filter((g) => g.id === 'frozen'), ...groups.filter((g) => g.id !== 'frozen')] : groups;
}

/** Used for products the person names themselves. */
export const CUSTOM_DAYS = { fridge: 5, opened: 3 };
