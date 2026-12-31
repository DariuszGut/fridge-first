import { Text as RNText, type TextProps } from 'react-native';
import { fonts, useTheme } from '@/theme';

const VARIANTS = {
  h1: { size: 32, line: 37, weight: 800, spacing: -0.9 },
  title: { size: 29, line: 35, weight: 800, spacing: -0.8 },
  hero: { size: 25, line: 29, weight: 800, spacing: -0.5 },
  h2: { size: 20, line: 26, weight: 800, spacing: -0.4 },
  h3: { size: 17, line: 23, weight: 800, spacing: -0.1 },
  name: { size: 17, line: 23, weight: 700, spacing: 0 },
  body: { size: 16, line: 22, weight: 500, spacing: 0 },
  strong: { size: 16, line: 22, weight: 700, spacing: 0 },
  note: { size: 14, line: 19, weight: 500, spacing: 0 },
  tag: { size: 14, line: 19, weight: 700, spacing: 0 },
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
          fontFamily: fonts[v.weight],
          fontSize: v.size,
          lineHeight: v.line,
          letterSpacing: v.spacing,
          color: color ?? (variant === 'note' ? theme.muted : theme.ink),
          textAlign: center ? 'center' : undefined,
        },
        style,
      ]}
    />
  );
}
