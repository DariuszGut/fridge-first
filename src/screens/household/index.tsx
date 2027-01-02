import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Share, StyleSheet, View } from 'react-native';
import { Button } from '@/components/buttons';
import { Group, Line } from '@/components/group';
import { LargeTitle, Screen } from '@/components/screen';
import { Sheet } from '@/components/sheet';
import { Text } from '@/components/text';
import type { Household } from '@/domain/types';
import { useStrings } from '@/hooks/use-strings';
import { invite, leaveHousehold, showCode, startHousehold } from '@/state/household';
import { useHome, useStore } from '@/state/store';
import { brand, useTheme } from '@/theme';
import { NameField, Problem, useRequest } from './fields';

export function HouseholdScreen() {
  const t = useStrings();
  const home = useHome();
  return (
    <Screen grouped back>
      <LargeTitle title={t.household} note={home ? undefined : t.householdIntro} />
      <View style={styles.list}>{home ? <Shared home={home} /> : <Alone />}</View>
    </Screen>
  );
}

function Alone() {
  const t = useStrings();
  const router = useRouter();
  const removed = useStore((s) => s.homeState === 'gone');
  const [name, setName] = useState('');
  const { busy, problem, run } = useRequest();
  return (
    <>
      {removed ? <Problem text={t.householdGone} /> : null}
      <Group footer={t.householdPrivacy}>
        <NameField value={name} onChange={setName} />
      </Group>
      <View style={styles.buttons}>
        <Button title={busy ? t.waiting : t.shareFridge} disabled={busy} onPress={() => run(() => startHousehold(name.trim() || t.someone))} />
        <Button kind="tinted" title={t.haveCode} disabled={busy} onPress={() => router.push('/join')} />
        <Problem text={problem} />
      </View>
    </>
  );
}

function Shared({ home }: { home: Household }) {
  const theme = useTheme();
  const t = useStrings();
  const state = useStore((s) => s.homeState);
  const [code, setCode] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const inviting = useRequest();
  const leave = useRequest();
  const people = Object.entries(home.members).sort(([a], [b]) => Number(b === home.uid) - Number(a === home.uid));
  return (
    <>
      <View style={[styles.invite, { backgroundColor: brand.green }]}>
        <Text variant="h2" color={brand.white}>
          {t.inviteTitle}
        </Text>
        <Text variant="sub" color="#D3E8DF">
          {code ? t.inviteHow : t.inviteText}
        </Text>
        {code ? (
          <Text variant="h1" color={brand.white} center selectable accessibilityLabel={code.split('').join(' ')} style={styles.code}>
            {showCode(code)}
          </Text>
        ) : null}
        <Button
          kind="lime"
          title={inviting.busy ? t.waiting : code ? t.sendCode : t.makeCode}
          disabled={inviting.busy}
          onPress={() => (code ? void Share.share({ message: t.inviteMessage(showCode(code)) }).catch(() => undefined) : inviting.run(async () => setCode(await invite())))}
          style={styles.send}
        />
        {inviting.problem ? (
          <Text variant="sub" color={brand.white} center accessibilityRole="alert">
            {inviting.problem}
          </Text>
        ) : null}
      </View>

      <Group title={t.members} footer={state === 'offline' ? t.syncOffline : state === 'failed' ? t.syncFailed : t.syncFresh}>
        {people.map(([uid, name]) => (
          <Line key={uid} label={name} note={uid === home.uid ? t.thisPhone : undefined} />
        ))}
      </Group>

      <Button kind="plain" title={t.leaveHousehold} onPress={() => setLeaving(true)} />
      {leaving ? (
        <Sheet title={t.leaveTitle} text={people.length > 1 ? t.leaveText : t.leaveLastText} onClose={() => setLeaving(false)}>
          <Button kind="strong" title={leave.busy ? t.waiting : t.leaveHousehold} disabled={leave.busy} onPress={() => leave.run(leaveHousehold)} />
          <Problem text={leave.problem} />
          <Text variant="note" color={theme.muted} center>
            {t.leaveKeeps}
          </Text>
        </Sheet>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  list: { gap: 24 },
  buttons: { gap: 10 },
  invite: { borderRadius: 24, borderCurve: 'continuous', padding: 18, gap: 4 },
  code: { marginTop: 14, letterSpacing: 2 },
  send: { marginTop: 14 },
});
