import { StyleSheet, TextInput, View } from 'react-native';
import { useTheme } from '@/theme';
import { Icon } from './icon';

export function SearchField(props: { value: string; onChange: (text: string) => void; placeholder: string; label: string; focus?: boolean; onSubmit?: () => void }) {
  const theme = useTheme();
  return (
    <View style={[styles.box, { backgroundColor: theme.soft }]}>
      <Icon name="search" color={theme.muted} size={18} />
      <TextInput
        value={props.value}
        onChangeText={props.onChange}
        placeholder={props.placeholder}
        placeholderTextColor={theme.muted}
        accessibilityLabel={props.label}
        autoFocus={props.focus}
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
  box: { minHeight: 44, borderRadius: 22, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: { flex: 1, minWidth: 0, minHeight: 44, paddingVertical: 0, fontSize: 17 },
});
