import { Image } from 'expo-image';
import { useState, type ComponentRef, type ReactNode, type Ref } from 'react';
import { StyleSheet, View } from 'react-native';
import { FRIDGE } from '@/domain/shelves';

/** The picture has this much room around the fridge for its shadow. */
const SHADOW = 20;
const MAX = 420;

/** The open fridge, as wide as the screen allows. `children` gets the scale of everything placed inside. */
export function Fridge({ ref, children }: { ref?: Ref<ComponentRef<typeof View>>; children: (scale: number) => ReactNode }) {
  const [width, setWidth] = useState(0);
  const scale = width / FRIDGE.width;
  return (
    <View onLayout={(e) => setWidth(Math.min(MAX, e.nativeEvent.layout.width))}>
      {scale ? (
        <View ref={ref} collapsable={false} style={{ width, height: FRIDGE.height * scale, alignSelf: 'center' }}>
          <View pointerEvents="none" style={{ position: 'absolute', left: -SHADOW * scale, top: -SHADOW * scale, width: (FRIDGE.width + 2 * SHADOW) * scale, height: (FRIDGE.height + 2 * SHADOW) * scale }}>
            <Image source={require('@/assets/fridge/interior.webp')} style={styles.fill} contentFit="fill" accessible={false} alt="" />
          </View>
          {children(scale)}
        </View>
      ) : null}
    </View>
  );
}

/** Glass fronts of the drawers and door racks; they go over the products. */
export function FridgeFronts() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Image source={require('@/assets/fridge/fronts.webp')} style={styles.fill} contentFit="fill" accessible={false} alt="" />
    </View>
  );
}

const styles = StyleSheet.create({ fill: { width: '100%', height: '100%' } });
