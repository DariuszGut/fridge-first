import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { Text } from '@/components/text';
import { useStrings } from '@/hooks/use-strings';
import { ServerError } from '@/services/home-server';
import { useTheme } from '@/theme';

const MAX_NAME = 40;

export function NameField({ value, onChange }: { value: string; onChange: (name: string) => void }) {
  const theme = useTheme();
  const t = useStrings();
  return (
    <View style={styles.row}>
      <Text>{t.yourName}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={t.yourNameHint}
        placeholderTextColor={theme.muted}
        accessibilityLabel={t.yourName}
        maxLength={MAX_NAME}
        autoCapitalize="words"
        autoCorrect={false}
        style={[styles.input, { color: theme.ink }]}
      />
    </View>
  );
}

/** Runs one request to the server at a time and turns a failure into a sentence. */
export function useRequest() {
  const t = useStrings();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const run = (work: () => Promise<string | void>) => {
    if (busy) return;
    setBusy(true);
    setProblem(null);
    work()
      .then(
        (text) => setProblem(text ?? null),
        (e: unknown) => setProblem(e instanceof ServerError && e.trouble === 'offline' ? t.noConnection : t.serverProblem),
      )
      .finally(() => setBusy(false));
  };
  return { busy, problem, run };
}

export function Problem({ text }: { text: string | null }) {
  const theme = useTheme();
  return text ? (
    <Text variant="sub" color={theme.danger} center accessibilityLiveRegion="polite" accessibilityRole="alert">
      {text}
    </Text>
  ) : null;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, paddingHorizontal: 16 },
  input: { flex: 1, minWidth: 0, minHeight: 52, fontSize: 17, textAlign: 'right', paddingVertical: 0, paddingHorizontal: 0 },
});
