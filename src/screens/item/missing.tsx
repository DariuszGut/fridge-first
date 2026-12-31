import { View } from 'react-native';
import { BackButton, Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { useStrings } from '@/hooks/use-strings';

/** The product was eaten or removed while this screen was open. */
export function Missing() {
  const t = useStrings();
  return (
    <Screen>
      <BackButton />
      <View style={{ paddingTop: 80 }}>
        <Text variant="hero" center>
          {t.notFound}
        </Text>
      </View>
    </Screen>
  );
}
