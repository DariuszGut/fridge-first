import { Text as RNText, type TextProps } from 'react-native';
import { useTheme } from '@/theme';

/** Apple's text styles in the system font, which also sets the right letter spacing for each size. */
const VARIANTS = {
  h1: { size: 34, line: 41, weight: '700' },
  title: { size: 24, line: 29, weight: '700' },
  h2: { size: 22, line: 28, weight: '700' },
  h3: { size: 17, line: 22, weight: '600' },
  body: { size: 17, line: 22, weight: '400' },
  strong: { size: 15, line: 20, weight: '600' },
  sub: { size: 15, line: 20, weight: '400' },
  note: { size: 13, line: 18, weight: '400' },
  tag: { size: 13, line: 18, weight: '600' },
} as const;

type Props = TextProps & { variant?: keyof typeof VARIANTS; color?: string; center?: boolean };

export function Text({ variant = 'body', color, center, style, ...rest }: Props) {
  const theme = useTheme();
  const v = VARIANTS[variant];
  const heading = variant === 'h1' || variant === 'title' || variant === 'h2';
  return (
    <RNText
      accessibilityRole={heading ? 'header' : undefined}
      maxFontSizeMultiplier={1.6}
      {...rest}
      style={[
        {
          fontSize: v.size,
          lineHeight: v.line,
          fontWeight: v.weight,
          color: color ?? (variant === 'note' || variant === 'sub' ? theme.muted : theme.ink),
          textAlign: center ? 'center' : undefined,
        },
        style,
      ]}
    />
  );
}
