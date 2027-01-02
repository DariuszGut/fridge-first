import { Image } from 'expo-image';
import { useState } from 'react';
import { View } from 'react-native';
import { PHOTOS } from '@/data/photos';
import type { Photo as PhotoValue } from '@/domain/types';
import { ownPhotoUri } from '@/services/own-photos';

const ELSEWHERE: PhotoValue = { kind: 'set', key: 'pojemnik' };

/** A photo taken on another phone of the household is not here; a plain container stands in for it. */
function useOwnPhoto(photo: PhotoValue): { photo: PhotoValue; onError: () => void } {
  const [missing, setMissing] = useState<string | null>(null);
  const uri = photo.kind === 'own' ? photo.uri : null;
  return { photo: uri && uri === missing ? ELSEWHERE : photo, onError: () => setMissing(uri) };
}

/** The name next to it says what it is, so the picture itself is hidden from screen readers. */
export function Photo({ photo: wanted, size, align = 'center' }: { photo: PhotoValue; size: number; align?: 'center' | 'bottom' | 'bottom right' }) {
  const { photo, onError } = useOwnPhoto(wanted);
  if (photo.kind === 'own') {
    return (
      <Image
        source={{ uri: ownPhotoUri(photo.uri) }} onError={onError}
        style={{ width: size, height: size, borderRadius: size * 0.2 }}
        contentFit="cover"
        accessible={false}
        alt=""
      />
    );
  }
  return <Image source={PHOTOS[photo.key].photo} style={{ width: size, height: size }} contentFit="contain" contentPosition={align} accessible={false} alt="" />;
}

/** The outline picture is this much bigger than the product on every side, as a part of its longer side. */
const EDGE = 0.04;

/** A product standing in the fridge. Urgent ones get a coloured outline. */
export function StandingPhoto({ photo: wanted, width, height, outline }: { photo: PhotoValue; width: number; height: number; outline: string | null }) {
  const { photo, onError } = useOwnPhoto(wanted);
  if (photo.kind === 'own') {
    return (
      <View style={{ width, height, borderRadius: width * 0.18, borderWidth: 2, borderColor: outline ?? '#FFFFFF', backgroundColor: '#FFFFFF' }}>
        <Image source={{ uri: ownPhotoUri(photo.uri) }} onError={onError} style={{ flex: 1, borderRadius: width * 0.13 }} contentFit="cover" accessible={false} alt="" />
      </View>
    );
  }
  const p = PHOTOS[photo.key];
  const edge = Math.max(width, height) * EDGE;
  return (
    <View style={{ width, height }}>
      {outline ? (
        <Image source={p.outline} tintColor={outline} style={{ position: 'absolute', left: -edge, top: -edge, width: width + 2 * edge, height: height + 2 * edge }} contentFit="fill" accessible={false} alt="" />
      ) : null}
      <Image source={p.photo} style={{ width, height }} contentFit="fill" accessible={false} alt="" />
    </View>
  );
}
