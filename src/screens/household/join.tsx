import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { Button } from '@/components/buttons';
import { Group } from '@/components/group';
import { LargeTitle, Screen } from '@/components/screen';
import { useStrings } from '@/hooks/use-strings';
import { cleanCode, CODE_LENGTH, joinHousehold, showCode } from '@/state/household';
import { useHome } from '@/state/store';
import { useTheme } from '@/theme';
import { NameField, Problem, useRequest } from './fields';

export function JoinHousehold() {
  const theme = useTheme();
  const t = useStrings();
  const router = useRouter();
  const already = useHome() !== null;
  const given = useLocalSearchParams<{ code?: string }>().code;
  const [code, setCode] = useState(cleanCode(given ?? ''));
  const [name, setName] = useState('');
  const { busy, problem, run } = useRequest();
  const join = () =>
    run(async () => {
      if ((await joinHousehold(code, name.trim() || t.someone)) === 'wrongCode') return t.wrongCode;
      router.dismissTo('/');
    });
  return (
    <Screen grouped back>
      <LargeTitle title={t.joinTitle} note={t.joinText} />
      <View style={styles.list}>
        <TextInput
          value={showCode(code)}
          onChangeText={(text) => setCode(cleanCode(text))}
          placeholder="ABCD 2345"
          placeholderTextColor={theme.muted}
          accessibilityLabel={t.codeLabel}
          autoCapitalize="characters"
          autoCorrect={false}
          autoComplete="off"
          maxLength={CODE_LENGTH + 4}
          style={[styles.code, { color: theme.ink, backgroundColor: theme.card }]}
        />
        <Group footer={t.joinPrivacy}>
          <NameField value={name} onChange={setName} />
        </Group>
        <View style={styles.buttons}>
          <Button title={busy ? t.waiting : t.join} disabled={busy || already || code.length !== CODE_LENGTH} onPress={join} />
          <Problem text={already ? t.alreadyShared : problem} />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: 24 },
  code: { height: 72, borderRadius: 24, borderCurve: 'continuous', fontSize: 30, fontWeight: '700', letterSpacing: 2, textAlign: 'center' },
  buttons: { gap: 10 },
});
