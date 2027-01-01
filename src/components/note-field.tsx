import { StyleSheet, TextInput, View } from 'react-native';
import { MAX_NOTE } from '@/domain/form';
import { useStrings } from '@/hooks/use-strings';
import { fonts, useTheme } from '@/theme';
import { Text } from './text';

/** Free text about a product, for example its brand. */
export function NoteField({ value, onChange }: { value: string | null; onChange: (note: string) => void }) {
  const theme = useTheme();
  const t = useStrings();
  return (
    <View style={[styles.box, { backgroundColor: theme.card }]}>
      <Text variant="strong">{t.noteTitle}</Text>
      <TextInput
        value={value ?? ''}
        onChangeText={onChange}
        placeholder={t.noteHint}
        placeholderTextColor={theme.muted}
        accessibilityLabel={`${t.noteTitle}, ${t.noteHint}`}
        multiline
        maxLength={MAX_NOTE}
        style={[styles.input, { color: theme.ink }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: 28, paddingHorizontal: 20, paddingTop: 14, paddingBottom: 8 },
  input: { minHeight: 52, paddingTop: 4, paddingBottom: 6, paddingHorizontal: 0, fontFamily: fonts[500], fontSize: 16, textAlignVertical: 'top' },
});
