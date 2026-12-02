
import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  type DimensionValue,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface ProductSkeletonProps {
  cardWidth?: DimensionValue;
  count?: number;
}

export default function ProductSkeleton({
  cardWidth = '48%',
  count = 4,
}: ProductSkeletonProps) {
  const shimmerAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(shimmerAnimation, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      }),
    );

    animation.start();

    return () => {
      animation.stop();
    };
  }, [shimmerAnimation]);

  const translateX = shimmerAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [-180, 250],
  });

  const renderShimmer = () => (
    <Animated.View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        {
          transform: [{ translateX }],
        },
      ]}
    >
      <LinearGradient
        colors={['transparent', '#FFFFFF', 'transparent']}
        locations={[0, 0.5, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.shimmer}
      />
    </Animated.View>
  );

  const renderPlaceholder = (style: object) => (
    <View style={[styles.placeholder, style]}>
      {renderShimmer()}
    </View>
  );

  return (
    <View style={styles.container}>
      {Array.from({ length: count }).map((_, index) => (
        <View
          key={index}
          style={[styles.card, { width: cardWidth }]}
        >
          {renderPlaceholder(styles.image)}

          <View style={styles.details}>
            {renderPlaceholder(styles.title)}
            {renderPlaceholder(styles.subtitle)}

            <View style={styles.bottomRow}>
              {renderPlaceholder(styles.price)}
              {renderPlaceholder(styles.rating)}
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
    paddingBottom: 12,
  },
  placeholder: {
    backgroundColor: '#E5E7EB',
    overflow: 'hidden',
    borderRadius: 6,
  },
  image: {
    width: '100%',
    height: 150,
    borderRadius: 10,
  },
  details: {
    padding: 10,
    gap: 10,
  },
  title: {
    width: '85%',
    height: 14,
  },
  subtitle: {
    width: '55%',
    height: 12,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  price: {
    width: '35%',
    height: 16,
  },
  rating: {
    width: '25%',
    height: 16,
  },
  shimmer: {
    flex: 1,
    width: 120,
  },
});
