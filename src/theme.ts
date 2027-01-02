import { Platform, useColorScheme } from 'react-native';

/** Neutral surfaces like in Apple's own apps; the colour comes from the food, the green and the urgency tags. */
const light = {
  dark: false,
  /** Lists of products. */
  bg: '#FFFFFF',
  /** Behind grouped cards: forms, details, settings. */
  grouped: '#F2F2F7',
  card: '#FFFFFF',
  tile: '#F2F2F7',
  coldTile: '#E9F1F7',
  ink: '#000000',
  muted: '#6C6C70',
  /** Small grey buttons and fields. */
  soft: '#EEEEF0',
  line: '#D8D8DC',
  track: '#E3E3E8',
  thumb: '#FFFFFF',
  /** Text and icons that can be tapped. */
  tint: '#0F5A43',
  /** Filled buttons. */
  fill: '#0F5A43',
  tintSoft: '#DCEBE4',
  danger: '#C8351F',
  strong: '#13211B',
  onStrong: '#FFFFFF',
  cold: '#DCE9F2',
  onCold: '#1F4E6B',
};

type Colors = typeof light;

const dark: Colors = {
  dark: true,
  bg: '#000000',
  grouped: '#000000',
  card: '#1C1C1E',
  tile: '#2C2C2E',
  coldTile: '#22333F',
  ink: '#FFFFFF',
  muted: '#A1A1A8',
  soft: '#2C2C2E',
  line: '#38383A',
  track: '#2C2C2E',
  thumb: '#636366',
  tint: '#6FCFA5',
  fill: '#1A7556',
  tintSoft: '#1D3A2E',
  danger: '#FF7A66',
  strong: '#EEF5F1',
  onStrong: '#13211B',
  cold: '#22333F',
  onCold: '#BFDDF0',
};

/** The same in light and dark mode. */
export const brand = {
  green: '#0F5A43',
  onGreenMuted: '#D3E8DF',
  lime: '#D4F25A',
  ink: '#13211B',
  white: '#FFFFFF',
  blue: '#1F4E6B',
  onBlueMuted: '#DCE9F2',
};

export const tags = {
  past: { bg: '#13211B', ink: '#FFFFFF' },
  today: { bg: '#C8351F', ink: '#FFFFFF' },
  soon: { bg: '#FFD267', ink: '#13211B' },
  later: { bg: '#D6EDE1', ink: '#0F4735' },
  frozen: { bg: '#DCE9F2', ink: '#13211B' },
};

/** Outlines on the shelves; the shelves look the same in both modes. */
export const outlines = { past: '#13211B', today: '#C8351F', soon: '#F2B01E', later: '#2E9E6B' };

/** Content stays readable on tablets and in a browser. */
export const MAX_WIDTH = 520;
export const GUTTER = 20;
/** The round add button above the tab bar. */
export const ADD_SIZE = 54;

/** How high the tab bar reaches from the bottom edge of a main screen. */
export function tabBarSpace(insetBottom: number) {
  // Android already ends the screen above its bar; on the iPhone the glass bar floats over the content.
  if (Platform.OS === 'android') return 0;
  if (Platform.OS === 'web') return Math.max(insetBottom, 16) + WEB_BAR_HEIGHT;
  // Inside a tab the iPhone already counts its bar into the safe area (49 or more); outside it reports the home bar only (34 at most).
  return insetBottom > 40 ? insetBottom : insetBottom + 50;
}

/** Distance of the round add button from the bottom edge of a main screen. */
export const addButtonBottom = (insetBottom: number) => tabBarSpace(insetBottom) + 16;

/** Distance of messages from the bottom edge of the whole app, so that they end just above the add button. */
export function messageBottom(insetBottom: number) {
  const androidBar = Platform.OS === 'android' ? insetBottom + 80 : 0;
  return androidBar + addButtonBottom(insetBottom) + ADD_SIZE + 12;
}
export const WEB_BAR_HEIGHT = 60;

export function useTheme(): Colors {
  return useColorScheme() === 'dark' ? dark : light;
}
