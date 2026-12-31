import { useColorScheme } from 'react-native';

const light = {
  dark: false,
  bg: '#EFF4F1',
  card: '#FFFFFF',
  tile: '#F1F6F3',
  coldTile: '#EDF3F8',
  ink: '#13211B',
  muted: '#55665E',
  bar: '#13211B',
  soft: '#EFF4F1',
  line: '#E3EBE6',
  dashed: '#C3D3CB',
  /** Buttons with the most weight on a screen. */
  strong: '#13211B',
  onStrong: '#FFFFFF',
  outline: '#0F5A43',
  stage: '#CFE8DB',
  stageGlow: '#EAF7F0',
  cold: '#DCE9F2',
  onCold: '#13211B',
};

type Colors = typeof light;

const dark: Colors = {
  dark: true,
  bg: '#0C1511',
  card: '#17231D',
  tile: '#24372E',
  coldTile: '#22333F',
  ink: '#EEF5F1',
  muted: '#A3B5AC',
  bar: '#26382F',
  soft: '#26382F',
  line: '#26382F',
  dashed: '#3B5046',
  strong: '#EEF5F1',
  onStrong: '#13211B',
  outline: '#8FD3B6',
  stage: '#1A3A2E',
  stageGlow: '#2F5F4C',
  cold: '#22333F',
  onCold: '#EEF5F1',
};

/** The same in light and dark mode. */
export const brand = {
  green: '#0F5A43',
  greenGlow: '#2A8466',
  onGreenMuted: '#D3E8DF',
  lime: '#D4F25A',
  ink: '#13211B',
  white: '#FFFFFF',
  blue: '#1F4E6B',
  blueGlow: '#3F7FA6',
  onBlueMuted: '#DCE9F2',
};

export const tags = {
  past: { bg: '#13211B', ink: '#FFFFFF' },
  today: { bg: '#C8351F', ink: '#FFFFFF' },
  soon: { bg: '#FFD267', ink: '#13211B' },
  later: { bg: '#D6EDE1', ink: '#0F4735' },
  frozen: { bg: '#DCE9F2', ink: '#13211B' },
  lime: { bg: '#D4F25A', ink: '#13211B' },
};

/** Outlines on the shelves; the shelves look the same in both modes. */
export const outlines = { past: '#13211B', today: '#C8351F', soon: '#F2B01E', later: '#2E9E6B' };

export const fonts = {
  500: 'Manrope_500Medium',
  600: 'Manrope_600SemiBold',
  700: 'Manrope_700Bold',
  800: 'Manrope_800ExtraBold',
} as const;

/** Content stays readable on tablets and in a browser. */
export const MAX_WIDTH = 520;
export const GUTTER = 20;
/** Room for the floating bar at the bottom of the main screens. */
export const BAR_HEIGHT = 64;

export function useTheme(): Colors {
  return useColorScheme() === 'dark' ? dark : light;
}
