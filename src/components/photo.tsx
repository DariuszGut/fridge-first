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

/** A product standing on a shelf, with a coloured outline that shows how urgent it is. */
export function ShelfPhoto({ photo, width, height, outline }: { photo: PhotoValue; width: number; height: number; outline: string }) {
  if (photo.kind === 'own') {
    return (
      <View style={{ width, height, borderRadius: width * 0.18, borderWidth: 2.5, borderColor: outline, backgroundColor: '#FFFFFF', padding: 2 }}>
        <Image source={{ uri: ownPhotoUri(photo.uri) }} style={{ flex: 1, borderRadius: width * 0.11 }} contentFit="cover" accessible={false} alt="" />
      </View>
    );
  }
  const p = PHOTOS[photo.key];
  const fill = { position: 'absolute', width, height } as const;
  return (
    <View style={{ width, height }}>
      <Image source={p.outline} tintColor={outline} style={fill} contentFit="fill" accessible={false} alt="" />
      <Image source={p.shelf} style={fill} contentFit="fill" accessible={false} alt="" />
    </View>
  );
}
