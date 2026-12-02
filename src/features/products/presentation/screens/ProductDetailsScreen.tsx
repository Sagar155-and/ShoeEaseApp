import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  Platform,
  ToastAndroid,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { HomeStackParamList } from '../../../../navigation/types';
import { useShopStore } from '../../../../store/useShopStore';
import { useCartViewModel } from '../../../../features/cart/presentation/viewmodels/useCartViewModel';
import { useWishlistViewModel } from '../../../../features/wishlist/presentation/viewmodels/useWishlistViewModel';

type ProductDetailsProps = NativeStackScreenProps<
  HomeStackParamList,
  'ProductDetails'
>;

const accordionData = [
  {
    id: '1',
    title: 'Product Description',
    description:
      'Engineered for premium performance and urban comfort. Features cutting-edge responsive cushioning, breathable mesh panels, and reinforced heel support for all-day wear.',
  },
  {
    id: '2',
    title: 'Specifications & Materials',
    description:
      '• Upper: Engineered Breathable Mesh & Synthetic Suede\n• Midsole: High-rebound EVA with Air Cushion Unit\n• Outsole: Multi-surface Traction Rubber\n• Closure: Adaptive Lace-Up System\n• Origin: Vietnam',
  },
  {
    id: '3',
    title: 'Customer Reviews (4.8 / 5.0)',
    description:
      '★★★★★ "Best running shoes I have owned. Incredibly lightweight and bouncy!" - Rahul M.\n\n★★★★☆ "Super stylish and comfortable for gym & daily walks." - Priya K.',
  },
  {
    id: '4',
    title: 'Delivery & Free Returns',
    description:
      'Standard Delivery: 2-4 business days. Free 30-day return policy on all unworn items with original box and tags intact.',
  },
];

export default function ProductDetailsScreen({
  route,
  navigation,
}: ProductDetailsProps) {
  const { productId } = route.params;
  const products = useShopStore((s) => s.products);
  const { addToCart } = useCartViewModel();
  const { isInWishlist, toggleWishlist } = useWishlistViewModel();

  const product = products.find((p) => p.id === productId) || {
      id: productId,
      name: route.params.productName || 'ShoeEase Sneaker',
      brand: route.params.brand || 'ShoeEase',
      category: (route.params.category as any) || 'Running Shoes',
      targetAudience: 'Men' as const,
      price: route.params.price || 4999,
      originalPrice: 6499,
      image:
        route.params.image ||
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600',
      rating: 4.8,
      reviewsCount: 142,
      description: route.params.description ||'Engineered for maximum comfort and high durability.',
      specifications: 'Material: Mesh\nSole: Rubber',
      sizes: [7, 8, 9, 10, 11],
    };

  const availableSizes = product.sizes?.length ? product.sizes : [7, 8, 9, 10, 11];
  const isFaved = isInWishlist(product.id);
  const [selectedSize, setSelectedSize] = useState<number>(availableSizes[0] || 8);
  const [quantity, setQuantity] = useState(1);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  const scale = useRef(new Animated.Value(1)).current;

  const pinchGesture = Gesture.Pinch()
    .runOnJS(true)
    .onUpdate((event) => {
      scale.setValue(Math.max(1, Math.min(event.scale, 2.5)));
    })
    .onEnd(() => {
      Animated.spring(scale, {
        toValue: 1,
        useNativeDriver: true,
      }).start();
    });

  const doubleTapGesture = Gesture.Tap()
    .numberOfTaps(2)
    .runOnJS(true)
    .onEnd(() => {
      toggleWishlist(product);
      if (Platform.OS === 'android') {
        ToastAndroid.show(
          isFaved ? 'Removed from Wishlist' : 'Added to Wishlist ❤️',
          ToastAndroid.SHORT
        );
      }
    });

  const combinedGestures = Gesture.Simultaneous(pinchGesture, doubleTapGesture);

  const handleAddToCart = () => {
    addToCart(product, selectedSize, quantity);
    if (Platform.OS === 'android') {
      ToastAndroid.show(
        `Added ${quantity}x ${product.name} (Size ${selectedSize}) to Cart!`,
        ToastAndroid.SHORT
      );
    } else {
      Alert.alert(
        'Added to Cart',
        `${product.name} (Size UK ${selectedSize}) has been added to your cart.`
      );
    }
  };

  const handleBuyNow = () => {
    addToCart(product, selectedSize, quantity);
    // @ts-ignore
    navigation.navigate('Cart');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Pressable
          style={styles.iconButton}
          onPress={() => navigation.goBack()}
          hitSlop={8}
        >
          <Ionicons name="arrow-back" size={24} color="#0F172A" />
        </Pressable>

        <Text style={styles.headerTitle} numberOfLines={1}>
          {product.name}
        </Text>

        <Pressable
          style={[styles.iconButton, isFaved && styles.favedButton]}
          onPress={() => toggleWishlist(product)}
          hitSlop={8}
        >
          <Ionicons
            name={isFaved ? 'heart' : 'heart-outline'}
            size={24}
            color={isFaved ? '#EF4444' : '#0F172A'}
          />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        <GestureDetector gesture={combinedGestures}>
          <View style={styles.imageCard}>
            <View style={styles.hintBadge}>
              <Ionicons name="expand-outline" size={14} color="#64748B" />
              <Text style={styles.hintText}>Pinch to zoom • Double-tap to ❤️</Text>
            </View>
            <Animated.Image
              source={{ uri: product.image }}
              style={[
                styles.productImage,
                { transform: [{ scale }] },
              ]}
              resizeMode="contain"
            />
          </View>
        </GestureDetector>

        <View style={styles.infoSection}>
          <View style={styles.brandRatingRow}>
            <Text style={styles.brandText}>{product.brand}</Text>
            <View style={styles.ratingBadge}>
              <Ionicons name="star" size={14} color="#F59E0B" />
              <Text style={styles.ratingBadgeText}>{product.rating}</Text>
              <Text style={styles.reviewsText}>({product.reviewsCount} reviews)</Text>
            </View>
          </View>

          <Text style={styles.productName}>{product.name}</Text>

          <View style={styles.priceRow}>
            <Text style={styles.price}>₹{product.price}</Text>
            {product.originalPrice && (
              <>
                <Text style={styles.originalPrice}>₹{product.originalPrice}</Text>
                <View style={styles.discountBadge}>
                  <Text style={styles.discountBadgeText}>
                    {Math.round(
                      ((product.originalPrice - product.price) /
                        product.originalPrice) *
                        100
                    )}
                    % OFF
                  </Text>
                </View>
              </>
            )}
          </View>

          <Text style={styles.productDescription}>{product.description}</Text>

          <View style={styles.selectorSection}>
            <View style={styles.selectorHeader}>
              <Text style={styles.sectionLabel}>Select Size (UK)</Text>
              <Text style={styles.sizeGuideText}>Size Guide</Text>
            </View>
            <View style={styles.sizesRow}>
              {availableSizes.map((size) => (
                <Pressable
                  key={size}
                  style={[
                    styles.sizeChip,
                    selectedSize === size && styles.sizeChipSelected,
                  ]}
                  onPress={() => setSelectedSize(size)}
                >
                  <Text
                    style={[
                      styles.sizeChipText,
                      selectedSize === size && styles.sizeChipTextSelected,
                    ]}
                  >
                    UK {size}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.quantitySection}>
            <Text style={styles.sectionLabel}>Quantity</Text>
            <View style={styles.quantityControl}>
              <Pressable
                style={styles.quantityBtn}
                onPress={() => setQuantity((prev) => Math.max(1, prev - 1))}
              >
                <Ionicons name="remove" size={18} color="#0F172A" />
              </Pressable>
              <Text style={styles.quantityValue}>{quantity}</Text>
              <Pressable
                style={styles.quantityBtn}
                onPress={() => setQuantity((prev) => prev + 1)}
              >
                <Ionicons name="add" size={18} color="#0F172A" />
              </Pressable>
            </View>
          </View>

          <View style={styles.accordionContainer}>
            {accordionData.map((item, index) => {
              const isExpanded = expandedIndex === index;
              return (
                <View key={item.id} style={styles.accordionItem}>
                  <Pressable
                    style={[
                      styles.accordionHeader,
                      isExpanded && styles.accordionHeaderExpanded,
                    ]}
                    onPress={() =>
                      setExpandedIndex(isExpanded ? null : index)
                    }
                  >
                    <Text style={styles.accordionTitle}>{item.title}</Text>
                    <Ionicons
                      name={isExpanded ? 'chevron-up' : 'chevron-down'}
                      size={20}
                      color="#0F172A"
                    />
                  </Pressable>

                  {isExpanded && (
                    <View style={styles.accordionBody}>
                      <Text style={styles.accordionDescription}>
                        {item.description}
                      </Text>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <Pressable
          style={styles.addToCartButton}
          onPress={handleAddToCart}
        >
          <Ionicons name="bag-outline" size={20} color="#0F172A" />
          <Text style={styles.addToCartButtonText}>Add to Cart</Text>
        </Pressable>

        <Pressable
          style={styles.buyNowButton}
          onPress={handleBuyNow}
        >
          <Text style={styles.buyNowButtonText}>Buy Now</Text>
          <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  favedButton: {
    backgroundColor: '#FEE2E2',
  },
  headerTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    textAlign: 'center',
    marginHorizontal: 10,
  },
  scrollContainer: {
    paddingBottom: 100,
  },
  imageCard: {
    width: '100%',
    height: 300,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    position: 'relative',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  hintBadge: {
    position: 'absolute',
    top: 12,
    backgroundColor: '#F1F5F9',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    zIndex: 5,
  },
  hintText: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  productImage: {
    width: '85%',
    height: '80%',
  },
  infoSection: {
    padding: 18,
  },
  brandRatingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2563EB',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  ratingBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#B45309',
  },
  reviewsText: {
    fontSize: 11,
    color: '#92400E',
  },
  productName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0F172A',
    marginTop: 6,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 10,
  },
  price: {
    fontSize: 24,
    fontWeight: '800',
    color: '#2563EB',
  },
  originalPrice: {
    fontSize: 16,
    color: '#94A3B8',
    textDecorationLine: 'line-through',
  },
  discountBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  discountBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#15803D',
  },
  productDescription: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 22,
    marginTop: 12,
  },
  selectorSection: {
    marginTop: 22,
  },
  selectorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  sizeGuideText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2563EB',
  },
  sizesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  sizeChip: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  sizeChipSelected: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  sizeChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
  },
  sizeChipTextSelected: {
    color: '#FFFFFF',
  },
  quantitySection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  quantityBtn: {
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityValue: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    paddingHorizontal: 14,
  },
  accordionContainer: {
    marginTop: 24,
    gap: 10,
  },
  accordionItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  accordionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  accordionHeaderExpanded: {
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  accordionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  accordionBody: {
    padding: 16,
  },
  accordionDescription: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 20,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    flexDirection: 'row',
    padding: 14,
    gap: 12,
  },
  addToCartButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderColor: '#0F172A',
    borderRadius: 14,
    paddingVertical: 14,
  },
  addToCartButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  buyNowButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#2563EB',
    borderRadius: 14,
    paddingVertical: 14,
  },
  buyNowButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
