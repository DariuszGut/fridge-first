import { PHOTOS, type PhotoKey } from './photos';

/** How wide each product is in the drawn fridge, so that a lemon is not as big as a lettuce. */
const WIDTHS: Partial<Record<PhotoKey, number>> = {
  awokado: 40,
  borowki: 40,
  cebula: 36,
  cytryna: 30,
  hummus: 38,
  jablko: 38,
  jajka: 42,
  jogurt_czerwony: 34,
  jogurt_kubek: 38,
  jogurt_pitny: 24,
  jogurt_sloik: 34,
  kefir: 26,
  ketchup: 26,
  losos: 46,
  margaryna: 40,
  maslo_kostka: 38,
  maslo_papier: 34,
  mleko_butelka: 30,
  mleko_karton: 30,
  mleko_plastik: 34,
  mleko_uht: 30,
  ogorek: 46,
  papryka: 42,
  pieczarki: 38,
  pomarancza: 38,
  pomidor: 34,
  ser_kawalek: 42,
  smietana: 38,
  sok: 30,
  truskawki: 40,
  twarog: 40,
};
const USUAL = 44;
/** A photo taken by the person is a small framed square. */
const OWN = 38;

export function sizeInFridge(key: PhotoKey | null): { width: number; height: number } {
  if (!key) return { width: OWN, height: OWN };
  const { width, height } = PHOTOS[key];
  const wide = WIDTHS[key] ?? USUAL;
  return { width: wide, height: (wide * height) / width };
}
