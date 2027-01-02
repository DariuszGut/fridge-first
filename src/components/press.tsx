import type { ReactNode } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

type Props = Omit<PressableProps, 'style' | 'children'> & { label?: string; style?: StyleProp<ViewStyle>; children?: ReactNode };

/** Every tappable thing in the app: a button for screen readers, with the same answer to a touch. */
export function Press({ label, style, disabled, accessibilityState, children, ...rest }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled, ...accessibilityState }}
      disabled={disabled}
      {...rest}
      style={({ pressed }) => [style, disabled ? { opacity: 0.4 } : pressed ? { opacity: 0.82, transform: [{ scale: 0.98 }] } : null]}
    >
      {children}
    </Pressable>
  );
}
