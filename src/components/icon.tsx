import Svg, { Circle, Path, Rect } from 'react-native-svg';

const SHAPES = {
  back: <Path d="M19 12H5M11 6L5 12L11 18" />,
  plus: <Path d="M12 5V19M5 12H19" />,
  minus: <Path d="M5 12H19" />,
  check: <Path d="M5 12.5L10 17.5L19 7" />,
  close: <Path d="M6 6L18 18M18 6L6 18" />,
  chevron: <Path d="M9 6L15 12L9 18" />,
  previous: <Path d="M15 6L9 12L15 18" />,
  search: (
    <>
      <Circle cx="11" cy="11" r="6.5" />
      <Path d="M16 16L20 20" />
    </>
  ),
  fridge: (
    <>
      <Rect x="6" y="3" width="12" height="18" rx="2.5" />
      <Path d="M6 10H18M9 6V7.5M9 13V15.5" />
    </>
  ),
  freezer: <Path d="M12 3V21M4.2 7.5L19.8 16.5M19.8 7.5L4.2 16.5M9.5 4.5L12 7L14.5 4.5M9.5 19.5L12 17L14.5 19.5" />,
  settings: (
    <>
      <Path d="M4 8H13M19 8H20M4 16H5M11 16H20" />
      <Circle cx="16" cy="8" r="2.6" />
      <Circle cx="8" cy="16" r="2.6" />
    </>
  ),
  list: <Path d="M9 7H20M9 12H20M9 17H20M4.5 7H4.6M4.5 12H4.6M4.5 17H4.6" />,
  shelves: (
    <>
      <Rect x="4" y="3" width="16" height="18" rx="2.5" />
      <Path d="M4 9H20M4 15H20" />
    </>
  ),
  open: (
    <>
      <Path d="M5 10H19V18.5Q19 21 16.5 21H7.5Q5 21 5 18.5Z" />
      <Path d="M4 7L18 3" />
    </>
  ),
  copy: (
    <>
      <Rect x="4" y="8" width="12" height="12" rx="2.5" />
      <Path d="M8.5 4.5H17Q19.5 4.5 19.5 7V15.5" />
    </>
  ),
  calendar: (
    <>
      <Rect x="4" y="5" width="16" height="16" rx="3" />
      <Path d="M4 10H20M8.5 3V7M15.5 3V7" />
    </>
  ),
  camera: (
    <>
      <Path d="M4 9.5Q4 7.5 6 7.5H8L9.5 5H14.5L16 7.5H18Q20 7.5 20 9.5V17Q20 19 18 19H6Q4 19 4 17Z" />
      <Circle cx="12" cy="13" r="3.2" />
    </>
  ),
};

export type IconName = keyof typeof SHAPES;

/** Decorative: the button around it carries the label for screen readers. */
export function Icon({ name, color, size = 22, stroke = 2 }: { name: IconName; color: string; size?: number; stroke?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
      {SHAPES[name]}
    </Svg>
  );
}
