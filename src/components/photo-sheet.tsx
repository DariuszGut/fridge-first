import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { productById } from '@/data/catalog';
import type { PhotoKey } from '@/data/photos';
import type { Photo as PhotoValue } from '@/domain/types';
import { useStrings } from '@/hooks/use-strings';
import { keepOwnPhoto } from '@/services/own-photos';
import { useTheme } from '@/theme';
import { Button } from './buttons';
import { Photo } from './photo';
import { Press } from './press';
import { Sheet } from './sheet';
import { Text } from './text';

/** The ready photos of a product, or the person's own one. */
export function PhotoSheet({ productId, value, onPick, onClose }: { productId: string | null; value: PhotoValue; onPick: (photo: PhotoValue) => void; onClose: () => void }) {
  const theme = useTheme();
  const t = useStrings();
  const [problem, setProblem] = useState<string | null>(null);
  const keys: PhotoKey[] = productById(productId)?.photos ?? ['pojemnik'];
  const options: PhotoValue[] = [...keys.map((key) => ({ kind: 'set' as const, key })), ...(value.kind === 'own' ? [value] : [])];
  const same = (a: PhotoValue, b: PhotoValue) => (a.kind === 'set' ? b.kind === 'set' && a.key === b.key : b.kind === 'own' && a.uri === b.uri);

  const add = async (from: 'camera' | 'library') => {
    setProblem(null);
    try {
      if (from === 'camera' && !(await ImagePicker.requestCameraPermissionsAsync()).granted) return setProblem(t.noCamera);
      const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.6 };
      const result = from === 'camera' ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
      if (result.canceled) return;
      onPick({ kind: 'own', uri: await keepOwnPhoto(result.assets[0].uri) });
    } catch {
      setProblem(t.photoFailed);
    }
  };

  return (
    <Sheet title={t.choosePhoto} text={keys.length > 1 ? t.choosePhotoHint : undefined} onClose={onClose}>
      <View style={styles.grid} accessibilityRole="radiogroup">
        {options.map((photo, n) => {
          const on = same(photo, value);
          return (
            <Press
              key={photo.kind === 'set' ? photo.key : photo.uri}
              label={t.photoOption(n + 1)}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              onPress={() => onPick(photo)}
              style={[styles.option, { backgroundColor: theme.dark ? theme.tile : theme.card, borderColor: on ? theme.tint : 'transparent' }]}
            >
              <Photo photo={photo} size={92} />
            </Press>
          );
        })}
      </View>
      {problem ? (
        <Text variant="strong" center accessibilityRole="alert">
          {problem}
        </Text>
      ) : null}
      <View style={styles.actions}>
        <Button kind="tinted" icon="camera" title={t.takePhoto} onPress={() => void add('camera')} style={styles.action} />
        <Button kind="tinted" title={t.fromLibrary} onPress={() => void add('library')} style={styles.action} />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: { flexGrow: 1, flexBasis: '30%', maxWidth: '32%', minHeight: 112, borderRadius: 20, borderCurve: 'continuous', borderWidth: 2.5, alignItems: 'center', justifyContent: 'center' },
  actions: { flexDirection: 'row', gap: 8, marginTop: 4 },
  action: { flex: 1 },
});
