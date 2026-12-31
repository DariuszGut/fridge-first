import { StyleSheet, TextInput, View } from 'react-native';
import { fonts, useTheme } from '@/theme';
import { Icon } from './icon';

export function SearchField(props: { value: string; onChange: (text: string) => void; placeholder: string; label: string; focus?: boolean; onSubmit?: () => void }) {
  const theme = useTheme();
  return (
    <View style={[styles.box, { backgroundColor: theme.card }]}>
      <Icon name="search" color={theme.muted} />
      <TextInput
        value={props.value}
        onChangeText={props.onChange}
        placeholder={props.placeholder}
        placeholderTextColor={theme.muted}
        accessibilityLabel={props.label}
        autoFocus={props.focus ?? true}
        autoCorrect={false}
        maxLength={60}
        returnKeyType="search"
        clearButtonMode="while-editing"
        onSubmitEditing={props.onSubmit}
        style={[styles.input, { color: theme.ink }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { minHeight: 56, borderRadius: 28, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', gap: 10 },
  input: { flex: 1, minWidth: 0, minHeight: 56, fontFamily: fonts[700], fontSize: 17 },
});
