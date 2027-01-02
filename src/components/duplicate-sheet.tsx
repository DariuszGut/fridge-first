import { View } from 'react-native';
import type { Day } from '@/domain/dates';
import type { Item } from '@/domain/types';
import { describe } from '@/hooks/describe';
import { nameOf, useLanguage, useStrings } from '@/hooks/use-strings';
import { Button } from './buttons';
import { Group } from './group';
import { Row, Tag } from './rows';
import { Sheet } from './sheet';

/** Asks before the same product with the same date is added again. */
export function DuplicateSheet(props: { twin: Item; today: Day; onMore: () => void; onChange: () => void; onCancel: () => void }) {
  const t = useStrings();
  const language = useLanguage();
  const { twin, today } = props;
  const { note, colors } = describe(twin, today, t);
  return (
    <Sheet title={twin.place === 'freezer' ? t.duplicateFreezerTitle : t.duplicateTitle} text={t.duplicateText} onClose={props.onChange}>
      <Group>
        <View style={{ paddingHorizontal: 12 }}>
          <Row last photo={twin.photo} cold={twin.place === 'freezer'} name={nameOf(twin, language)} note={twin.grams ? `${t.grams(twin.grams)}, ${note}` : note} right={<Tag text={t.pieces(twin.quantity)} colors={colors} />} />
        </View>
      </Group>
      <Button title={t.duplicateMore} onPress={props.onMore} />
      <Button kind="tinted" title={t.duplicateChange} onPress={props.onChange} />
      <Button kind="plain" title={t.duplicateCancel} onPress={props.onCancel} />
    </Sheet>
  );
}
