import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { IconName } from './icon';

const SYMBOLS: Record<IconName, SymbolViewProps['name']> = {
  back: 'chevron.backward',
  plus: 'plus',
  minus: 'minus',
  check: 'checkmark',
  close: 'xmark',
  chevron: 'chevron.right',
  previous: 'chevron.left',
  search: 'magnifyingglass',
  fridge: 'refrigerator',
  freezer: 'snowflake',
  settings: 'gearshape',
  open: 'shippingbox',
  copy: 'plus.square.on.square',
  calendar: 'calendar',
  camera: 'camera',
};

/** Apple's own symbols. Decorative: the button around it carries the label for screen readers. */
export function Icon({ name, color, size = 22, stroke = 2 }: { name: IconName; color: string; size?: number; stroke?: number }) {
  return <SymbolView name={SYMBOLS[name]} tintColor={color} size={size} weight={stroke > 2 ? 'semibold' : 'medium'} accessible={false} style={{ width: size, height: size }} />;
}
