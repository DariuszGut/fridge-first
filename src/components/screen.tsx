import { useRouter } from 'expo-router';
import { createContext, useContext, useRef, type ComponentRef, type ReactNode } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Photo as PhotoValue, Place } from '@/domain/types';
import { useStrings } from '@/hooks/use-strings';
import { ADD_SIZE, addButtonBottom, brand, GUTTER, MAX_WIDTH, tabBarSpace, useTheme } from '@/theme';
import { RoundButton } from './buttons';
import { Icon } from './icon';
import { Press } from './press';
import { PhotoTile } from './rows';
import { Text } from './text';

export function useGoBack() {
  const router = useRouter();
  return () => (router.canGoBack() ? router.back() : router.replace('/'));
}

/** Room kept at the end of a screen whose product card can be open. */
const CARD_SPACE = 150;

const Reveal = createContext<(top: number, bottom: number) => void>(() => {});
/** Scrolls until this part of the window, given by its top and bottom edge, is not covered by the open card. */
export const useReveal = () => useContext(Reveal);

type Props = {
  children: ReactNode;
  /** Product lists are plain; everything made of cards is grouped. */
  grouped?: boolean;
  /** Shows the back button above the scrolling part, so it never slides under the clock. */
  back?: boolean;
  title?: string;
  footer?: ReactNode;
  /** One of the main screens, with the tab bar over its bottom edge. */
  tab?: boolean;
  /** Shows the round add button for this place. */
  add?: Place;
  /** A card that stays above the tab bar and above everything on the screen; null while it is closed. */
  card?: ReactNode;
};

export function Screen({ children, grouped, back, title, footer, tab, add, card }: Props) {
  const theme = useTheme();
  const t = useStrings();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const goBack = useGoBack();
  const bg = grouped ? theme.grouped : theme.bg;
  const window = useWindowDimensions();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const offset = useRef(0);
  const reveal = (top: number, bottom: number) => {
    const low = window.height - barSpace - CARD_SPACE;
    const high = insets.top + 8;
    const by = bottom > low ? bottom - low : top < high ? top - high : 0;
    if (by) scroll.current?.scrollTo({ y: Math.max(0, offset.current + by), animated: true });
  };
  const barSpace = tab ? tabBarSpace(insets.bottom) : 0;
  return (
    <View style={[styles.fill, { backgroundColor: bg }]}>
      {back ? (
        <View style={{ paddingTop: insets.top + 6, paddingBottom: 6 }}>
          <View style={[styles.column, styles.nav]}>
            <RoundButton icon="back" label={t.back} onPress={goBack} />
            {title ? (
              <Text variant="h3" center accessibilityRole="header" style={styles.fill}>
                {title}
              </Text>
            ) : null}
            {title ? <View style={styles.balance} /> : null}
          </View>
        </View>
      ) : null}
      <ScrollView
        ref={scroll}
        onScroll={(e) => {
          offset.current = e.nativeEvent.contentOffset.y;
        }}
        scrollEventThrottle={32}
        style={styles.fill}
        contentInsetAdjustmentBehavior="never"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: back ? 6 : insets.top + 12, paddingBottom: tab ? barSpace + (card !== undefined ? CARD_SPACE : add ? ADD_SIZE + 32 : 24) : footer ? 20 : insets.bottom + 28 }}
      >
        <View style={styles.column}>
          <Reveal.Provider value={reveal}>{children}</Reveal.Provider>
        </View>
      </ScrollView>
      {back ? null : <View style={[styles.clock, { height: insets.top, backgroundColor: bg }]} />}
      {footer ? (
        <View style={{ paddingBottom: Math.max(insets.bottom, 16), paddingTop: 8 }}>
          <View style={styles.column}>{footer}</View>
        </View>
      ) : null}
      {card ? (
        <View pointerEvents="box-none" style={[styles.column, styles.card, { bottom: barSpace + 8 }]}>
          {card}
        </View>
      ) : add ? (
        <View pointerEvents="box-none" style={[styles.column, styles.addPlace, { bottom: addButtonBottom(insets.bottom) }]}>
          <Press label={t.addProduct} onPress={() => router.push(add === 'freezer' ? '/add?place=freezer' : '/add')} style={styles.add}>
            <Icon name="plus" color={brand.ink} size={24} stroke={2.4} />
          </Press>
        </View>
      ) : null}
    </View>
  );
}

/** Picture, name and the most important facts at the top of a details or form screen, like an app's page in the App Store. */
export function ProductHeader({ photo, cold, name, note, children }: { photo: PhotoValue; cold?: boolean; name: string; note?: string | null; children?: ReactNode }) {
  const theme = useTheme();
  return (
    <View style={styles.header}>
      <PhotoTile photo={photo} size={112} color={cold ? theme.cold : theme.card} />
      <View style={styles.words}>
        <Text variant="title">{name}</Text>
        {note ? <Text variant="sub">{note}</Text> : null}
        {children ? <View style={styles.extras}>{children}</View> : null}
      </View>
    </View>
  );
}

/** The large title of a main screen. */
export function LargeTitle({ title, note }: { title: string; note?: string }) {
  return (
    <View style={styles.large}>
      <Text variant="h1">{title}</Text>
      {note ? <Text variant="sub">{note}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  column: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', paddingHorizontal: GUTTER },
  nav: { flexDirection: 'row', alignItems: 'center', minHeight: 44 },
  balance: { width: 44 },
  clock: { position: 'absolute', top: 0, left: 0, right: 0 },
  card: { position: 'absolute', paddingHorizontal: 12 },
  addPlace: { position: 'absolute', alignItems: 'flex-end' },
  add: { width: ADD_SIZE, height: ADD_SIZE, borderRadius: ADD_SIZE / 2, backgroundColor: brand.lime, alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 16px rgba(0,0,0,0.18)' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 20 },
  words: { flex: 1, minWidth: 0, gap: 2 },
  extras: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginTop: 8 },
  large: { marginBottom: 12 },
});
