import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { useStrings } from '@/hooks/use-strings';

/** The product was eaten or removed while this screen was open. */
export function Missing() {
  const t = useStrings();
  return (
    <Screen back>
      <Text variant="h2" center style={{ paddingTop: 80 }}>
        {t.notFound}
      </Text>
    </Screen>
  );
}
