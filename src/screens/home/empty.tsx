import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/buttons';
import { Glow } from '@/components/glow';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { useStrings } from '@/hooks/use-strings';
import { useTheme } from '@/theme';

export function EmptyFridge() {
  const theme = useTheme();
  const t = useStrings();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <Screen
      bar
      top={
        <View style={[styles.stage, { backgroundColor: theme.stage, paddingTop: insets.top + 24 }]}>
          <Glow color={theme.stageGlow} />
          <Image source={require('@/assets/fridge.webp')} style={styles.fridge} contentFit="contain" accessible={false} alt="" />
        </View>
      }
    >
      <View style={styles.words}>
        <Text variant="h1" center>
          {t.emptyTitle}
        </Text>
        <Text center color={theme.muted}>
          {t.emptyText}
        </Text>
        <Button kind="lime" icon="plus" title={t.addProduct} onPress={() => router.push('/add')} style={styles.button} />
        <Text variant="note" center>
          {t.privacy}
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stage: { borderBottomLeftRadius: 44, borderBottomRightRadius: 44, overflow: 'hidden', alignItems: 'center', paddingBottom: 10 },
  fridge: { width: 290, height: 290 },
  words: { gap: 10, paddingTop: 6 },
  button: { marginTop: 8 },
});
