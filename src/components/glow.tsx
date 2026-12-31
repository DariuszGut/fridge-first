import { useId } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Defs, Ellipse, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';

const safeId = (id: string) => `g${id.replace(/[^a-zA-Z0-9]/g, '')}`;

/** Soft light behind a product. Fills its parent. */
export function Glow({ color, cx = '50%', cy = '62%', rx = '70%', ry = '70%' }: { color: string; cx?: string; cy?: string; rx?: string; ry?: string }) {
  const id = safeId(useId());
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" pointerEvents="none">
      <Defs>
        <RadialGradient id={id} cx={cx} cy={cy} rx={rx} ry={ry} fx={cx} fy={cy}>
          <Stop offset="0" stopColor={color} stopOpacity="1" />
          <Stop offset="1" stopColor={color} stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}

/** Shadow on the ground under a standing product. */
export function GroundShadow({ width }: { width: number }) {
  const id = safeId(useId());
  return (
    <Svg width={width} height={22} viewBox="0 0 100 22" preserveAspectRatio="none" pointerEvents="none">
      <Defs>
        <RadialGradient id={id} cx="50%" cy="50%" rx="50%" ry="50%">
          <Stop offset="0" stopColor="#0B2A1E" stopOpacity="0.42" />
          <Stop offset="1" stopColor="#0B2A1E" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Ellipse cx="50" cy="11" rx="50" ry="11" fill={`url(#${id})`} />
    </Svg>
  );
}

/** Lets a list fade out under the floating bar. */
export function FadeUp({ color, height }: { color: string; height: number }) {
  const id = safeId(useId());
  return (
    <Svg style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }} width="100%" height={height} pointerEvents="none">
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={color} stopOpacity="0" />
          <Stop offset="0.7" stopColor={color} stopOpacity="1" />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}
