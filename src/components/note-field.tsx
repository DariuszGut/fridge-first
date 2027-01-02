import { StyleSheet, TextInput, View } from 'react-native';
import { MAX_NOTE } from '@/domain/form';
import { useStrings } from '@/hooks/use-strings';
import { useTheme } from '@/theme';
import { Text } from './text';

/** Free text about a product, for example its brand. A row of a group. `plain` is for a place that already has the title: no label, ready to type. */
export function NoteField({ value, plain, onChange }: { value: string | null; plain?: boolean; onChange: (note: string) => void }) {
  const theme = useTheme();
  const t = useStrings();
  return (
    <View style={styles.box}>
      {plain ? null : <Text>{t.noteTitle}</Text>}
      <TextInput
        value={value ?? ''}
        onChangeText={onChange}
        placeholder={t.noteHint}
        placeholderTextColor={theme.muted}
        accessibilityLabel={`${t.noteTitle}, ${t.noteHint}`}
        multiline
        autoFocus={plain}
        maxLength={MAX_NOTE}
        style={[styles.input, plain ? styles.large : null, { color: theme.ink }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { paddingHorizontal: 16, paddingTop: 13, paddingBottom: 6 },
  input: { minHeight: 48, paddingTop: 2, paddingBottom: 6, paddingHorizontal: 0, fontSize: 15, textAlignVertical: 'top' },
  large: { minHeight: 76, fontSize: 17 },
});
