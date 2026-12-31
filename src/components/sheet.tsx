import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStrings } from '@/hooks/use-strings';
import { MAX_WIDTH, useTheme } from '@/theme';
import { RoundButton } from './buttons';
import { Text } from './text';

/** A panel from the bottom. Closes with the button, a tap outside or the system back gesture. */
export function Sheet({ title, text, onClose, children }: { title: string; text?: string; onClose: () => void; children: ReactNode }) {
  const theme = useTheme();
  const t = useStrings();
  const insets = useSafeAreaInsets();
  return (
    <Modal transparent animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <View style={styles.back}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessible={false} />
        <View style={[styles.panel, { backgroundColor: theme.bg, marginTop: insets.top + 24 }]} accessibilityViewIsModal>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingTop: 24, paddingBottom: Math.max(insets.bottom, 16) + 8 }}>
            <View style={styles.head}>
              <Text variant="hero" accessibilityRole="header" style={styles.title}>
                {title}
              </Text>
              <RoundButton icon="close" label={t.close} onPress={onClose} />
            </View>
            {text ? (
              <Text color={theme.muted} style={styles.text}>
                {text}
              </Text>
            ) : null}
            <View style={styles.body}>{children}</View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  back: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(12,30,23,0.5)' },
  panel: { width: '100%', maxWidth: MAX_WIDTH + 40, alignSelf: 'center', borderTopLeftRadius: 36, borderTopRightRadius: 36, overflow: 'hidden', flexShrink: 1 },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  title: { flex: 1, paddingTop: 8 },
  text: { marginTop: 4 },
  body: { marginTop: 16, gap: 8 },
});
