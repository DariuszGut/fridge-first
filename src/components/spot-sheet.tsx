import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { spotOf } from '@/data/catalog';
import { ZONES } from '@/domain/shelves';
import { SPOTS, type Item, type Spot } from '@/domain/types';
import { nameOf, useLanguage, useStrings } from '@/hooks/use-strings';
import { brand } from '@/theme';
import { Button } from './buttons';
import { Fridge } from './fridge';
import { Photo } from './photo';
import { Press } from './press';
import { Sheet } from './sheet';
import { Text } from './text';

/** Choosing where a product lies by tapping that part of the fridge. */
export function SpotSheet({ item, onPick, onClose }: { item: Item; onPick: (spot: Spot) => void; onClose: () => void }) {
  const t = useStrings();
  const language = useLanguage();
  const [spot, setSpot] = useState(spotOf(item));
  return (
    <Sheet title={t.spotTitle} text={t.spotText(nameOf(item, language))} onClose={onClose}>
      <Fridge>
        {(scale) =>
          SPOTS.map((s) => {
            const { x, y, width, height } = ZONES[s].area;
            const on = s === spot;
            return (
              <Press
                key={s}
                label={t.spots[s]}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                onPress={() => setSpot(s)}
                style={[styles.area, on ? styles.on : styles.off, { left: x * scale, top: y * scale, width: width * scale, height: height * scale, flexDirection: s === 'door' ? 'column' : 'row' }]}
              >
                <View style={{ opacity: on ? 1 : 0, position: on ? 'relative' : 'absolute' }}>
                  <Photo photo={item.photo} size={44 * scale} />
                </View>
                <Text variant="tag" color={brand.ink} center maxFontSizeMultiplier={1.2} style={styles.name}>
                  {t.spots[s]}
                </Text>
              </Press>
            );
          })
        }
      </Fridge>
      <Button title={t.done} onPress={() => onPick(spot)} style={styles.done} />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  area: { position: 'absolute', borderRadius: 10, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 4 },
  on: { backgroundColor: 'rgba(212,242,90,0.62)', borderWidth: 2.5, borderColor: brand.green },
  off: { backgroundColor: 'rgba(255,255,255,0.4)', borderWidth: 1.5, borderStyle: 'dashed', borderColor: 'rgba(15,90,67,0.45)' },
  name: { flexShrink: 1 },
  done: { marginTop: 12 },
});
