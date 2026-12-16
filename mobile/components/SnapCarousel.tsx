import React, { useRef, useState } from 'react';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { SpaceforgeTheme } from '../constants/theme';

interface SnapCarouselProps<T> {
  items: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  keyExtractor: (item: T, index: number) => string;
  cardWidthRatio?: number;
  gap?: number;
}

export function SnapCarousel<T>({
  items,
  renderItem,
  keyExtractor,
  cardWidthRatio = 0.84,
  gap = 12,
}: SnapCarouselProps<T>) {
  const { width } = useWindowDimensions();
  const [activeIndex, setActiveIndex] = useState(0);

  const clampedWidth = Math.min(width, 480);
  const cardWidth = Math.round(clampedWidth * cardWidthRatio);
  const snapInterval = cardWidth + gap;

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = e.nativeEvent.contentOffset.x;
    const nextIdx = Math.round(x / snapInterval);
    if (nextIdx !== activeIndex && nextIdx >= 0 && nextIdx < items.length) {
      setActiveIndex(nextIdx);
    }
  };

  if (items.length === 0) return null;

  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={snapInterval}
        snapToAlignment="start"
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={[styles.track, { gap }]}
      >
        {items.map((item, idx) => (
          <View key={keyExtractor(item, idx)} style={{ width: cardWidth }}>
            {renderItem(item, idx)}
          </View>
        ))}
      </ScrollView>

      {items.length > 1 && (
        <View style={styles.dots} accessibilityLabel="Carousel pagination">
          {items.map((item, idx) => (
            <View
              key={keyExtractor(item, idx)}
              style={[
                styles.dot,
                idx === activeIndex ? styles.dotActive : styles.dotInactive,
              ]}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 10,
  },
  track: {
    paddingHorizontal: SpaceforgeTheme.spacing.lg,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  dotActive: {
    width: 18,
    backgroundColor: SpaceforgeTheme.colors.brandBlue,
  },
  dotInactive: {
    width: 6,
    backgroundColor: SpaceforgeTheme.colors.border,
  },
});
