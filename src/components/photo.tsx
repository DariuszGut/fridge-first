import { Image } from 'expo-image';
import { View } from 'react-native';
import { PHOTOS } from '@/data/photos';
import type { Photo as PhotoValue } from '@/domain/types';
import { ownPhotoUri } from '@/services/own-photos';

/** The name next to it says what it is, so the picture itself is hidden from screen readers. */
export function Photo({ photo, size, align = 'center' }: { photo: PhotoValue; size: number; align?: 'center' | 'bottom' | 'bottom right' }) {
  if (photo.kind === 'own') {
    return (
      <Image
        source={{ uri: ownPhotoUri(photo.uri) }}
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
export function StandingPhoto({ photo, width, height, outline }: { photo: PhotoValue; width: number; height: number; outline: string | null }) {
  if (photo.kind === 'own') {
    return (
      <View style={{ width, height, borderRadius: width * 0.18, borderWidth: 2, borderColor: outline ?? '#FFFFFF', backgroundColor: '#FFFFFF' }}>
        <Image source={{ uri: ownPhotoUri(photo.uri) }} style={{ flex: 1, borderRadius: width * 0.13 }} contentFit="cover" accessible={false} alt="" />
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
