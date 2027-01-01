import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/buttons';
import { LargeTitle, Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { useStrings } from '@/hooks/use-strings';

export function EmptyFridge() {
  const t = useStrings();
  const router = useRouter();
  return (
    <Screen tab>
      <LargeTitle title={t.fridge} />
      <View style={styles.words}>
        <Image source={require('@/assets/fridge.webp')} style={styles.fridge} contentFit="contain" accessible={false} alt="" />
        <Text variant="h2" center>
          {t.emptyTitle}
        </Text>
        <Text variant="sub" center>
          {t.emptyText}
        </Text>
        <Button icon="plus" title={t.addProduct} onPress={() => router.push('/add')} style={styles.button} />
        <Text variant="note" center>
          {t.privacy}
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  words: { alignItems: 'center', gap: 8, paddingTop: 12 },
  fridge: { width: 220, height: 220, marginBottom: 8 },
  button: { marginTop: 12, marginBottom: 8, paddingHorizontal: 28 },
});
