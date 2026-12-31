import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStrings } from '@/hooks/use-strings';
import type { Photo as PhotoValue } from '@/domain/types';
import { BAR_HEIGHT, GUTTER, MAX_WIDTH, useTheme } from '@/theme';
import { RoundButton } from './buttons';
import { FadeUp, Glow, GroundShadow } from './glow';
import { Photo } from './photo';

export function useGoBack() {
  const router = useRouter();
  return () => (router.canGoBack() ? router.back() : router.replace('/'));
}

export function BackButton() {
  const t = useStrings();
  return <RoundButton icon="back" label={t.back} onPress={useGoBack()} />;
}

/** Space the floating bar takes on the main screens. */
export function useBarSpace() {
  const insets = useSafeAreaInsets();
  return BAR_HEIGHT + Math.max(insets.bottom, 16) + 20;
}

/** A scrolling screen; `footer` stays at the bottom, `top` goes edge to edge above the padding. */
export function Screen(props: { children: ReactNode; top?: ReactNode; footer?: ReactNode; bar?: boolean }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const barSpace = useBarSpace();
  return (
    <View style={[styles.fill, { backgroundColor: theme.bg }]}>
      <ScrollView
        style={styles.fill}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: props.top ? 0 : insets.top + 12, paddingBottom: props.bar ? barSpace : props.footer ? 20 : insets.bottom + 28 }}
      >
        {props.top}
        <View style={[styles.column, props.top ? { paddingTop: 18 } : null]}>{props.children}</View>
      </ScrollView>
      {props.footer ? (
        <View style={{ paddingBottom: Math.max(insets.bottom, 16) + 4, paddingTop: 8, backgroundColor: theme.bg }}>
          <View style={[styles.column, styles.footer]}>{props.footer}</View>
        </View>
      ) : null}
      {props.bar ? <FadeUp color={theme.bg} height={barSpace + 10} /> : null}
    </View>
  );
}

/** The product on its stage at the top of a details or form screen. */
export function Stage({ photo, height = 270, children }: { photo: PhotoValue; height?: number; children?: ReactNode }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const size = height - 74;
  return (
    <View style={[styles.stage, { height: height + insets.top, backgroundColor: theme.stage }]}>
      <Glow color={theme.stageGlow} />
      <View style={styles.standing}>
        {photo.kind === 'set' ? (
          <View style={styles.shadow}>
            <GroundShadow width={size * 0.85} />
          </View>
        ) : null}
        <Photo photo={photo} size={size} align="bottom" />
      </View>
      <View style={[styles.column, styles.back, { top: insets.top + 12 }]}>
        <BackButton />
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  column: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', paddingHorizontal: GUTTER },
  footer: { gap: 8 },
  stage: { borderBottomLeftRadius: 36, borderBottomRightRadius: 36, overflow: 'hidden', justifyContent: 'flex-end', alignItems: 'center' },
  standing: { marginBottom: 20, alignItems: 'center' },
  shadow: { position: 'absolute', bottom: -10 },
  back: { position: 'absolute', flexDirection: 'row', justifyContent: 'space-between' },
});
