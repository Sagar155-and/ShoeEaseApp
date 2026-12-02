import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
  Image,
  ScrollView,
  Platform,
  ToastAndroid,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useNavigation } from '@react-navigation/native';
import { ProductEntity } from '../../../../features/products/domain/entities/product.entity';
import { useWishlistViewModel } from '../../../../features/wishlist/presentation/viewmodels/useWishlistViewModel';
import { useCartViewModel } from '../../../../features/cart/presentation/viewmodels/useCartViewModel';

type SwipeableItemProps = {
  product: ProductEntity;
  onDismiss: (id: string) => void;
  onPress: (product: ProductEntity) => void;
  onAddToCart: (product: ProductEntity) => void;
};

function SwipeableWishlistItem({
  product,
  onDismiss,
  onPress,
  onAddToCart,
}: SwipeableItemProps) {
  const translateX = useRef(new Animated.Value(0)).current;

  const swipeGesture = Gesture.Pan()
    .runOnJS(true)
    .activeOffsetX([-15, 15])
    .onUpdate((event) => {
      translateX.setValue(event.translationX);
    })
    .onEnd((event) => {
      if (Math.abs(event.translationX) > 100) {
        const direction = event.translationX > 0 ? 1 : -1;
        Animated.timing(translateX, {
          toValue: direction * 500,
          duration: 200,
          useNativeDriver: true,
        }).start(({ finished }) => {
          if (finished) {
            onDismiss(product.id);
          }
        });
      } else {
        Animated.spring(translateX, {
          toValue: 0,
          useNativeDriver: true,
        }).start();
      }
    });

  const doubleTapGesture = Gesture.Tap()
    .numberOfTaps(2)
    .runOnJS(true)
    .onEnd(() => {
      onDismiss(product.id);
      if (Platform.OS === 'android') {
        ToastAndroid.show('Removed from Wishlist', ToastAndroid.SHORT);
      }
    });

  const singleTapGesture = Gesture.Tap()
    .runOnJS(true)
    .onEnd(() => {
      onPress(product);
    });

  const exclusiveTap = Gesture.Exclusive(doubleTapGesture, singleTapGesture);
  const combinedGesture = Gesture.Simultaneous(swipeGesture, exclusiveTap);

  return (
    <View style={styles.swipeContainer}>
      <View style={styles.backgroundDelete}>
        <Ionicons name="trash-outline" size={24} color="#EF4444" />
        <Text style={styles.deleteText}>Swipe to remove</Text>
      </View>

      <GestureDetector gesture={combinedGesture}>
        <Animated.View
          style={[styles.itemCard, { transform: [{ translateX }] }]}
        >
          <Image
            source={{ uri: product.image }}
            style={styles.itemImage}
            resizeMode="cover"
          />

          <View style={styles.itemInfo}>
            <Text style={styles.itemBrand}>{product.brand}</Text>
            <Text style={styles.itemName} numberOfLines={1}>
              {product.name}
            </Text>
            <Text style={styles.itemPrice}>₹{product.price}</Text>

            <View style={styles.actionRow}>
              <Pressable
                style={styles.moveToCartBtn}
                onPress={() => onAddToCart(product)}
              >
                <Ionicons name="bag-add-outline" size={15} color="#FFFFFF" />
                <Text style={styles.moveToCartText}>Move to Cart</Text>
              </Pressable>

              <Pressable
                style={styles.removeIconBtn}
                onPress={() => onDismiss(product.id)}
                hitSlop={8}
              >
                <Ionicons name="trash-outline" size={18} color="#94A3B8" />
              </Pressable>
            </View>
          </View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

export default function WishlistScreen() {
  const {
    wishlist,
    isLoading,
    isFetching,
    isError,
    refetch,
    removeFromWishlist,
  } = useWishlistViewModel();
  const { addToCart } = useCartViewModel();
  const navigation = useNavigation<any>();

  const handleProductPress = (product: ProductEntity) => {
    navigation.navigate('HomeStack', {
      screen: 'ProductDetails',
      params: {
        productId: product.id,
        productName: product.name,
        price: product.price,
        image: product.image,
        brand: product.brand,
        category: product.category,
        description: product.description,
      },
    });
  };

  const handleAddToCart = async (product: ProductEntity) => {
    try {
      await addToCart(product);
      await removeFromWishlist(product.id);
      if (Platform.OS === 'android') {
        ToastAndroid.show(`${product.name} moved to Cart!`, ToastAndroid.SHORT);
      } else {
        Alert.alert('Moved to Cart', `${product.name} has been added to your cart.`);
      }
    } catch {
      Alert.alert('Error', 'Could not move item to cart. Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Wishlist</Text>
        <Text style={styles.headerCount}>{wishlist.length} Items</Text>
      </View>

      <View style={styles.gestureHintBar}>
        <Ionicons name="hand-left-outline" size={16} color="#64748B" />
        <Text style={styles.gestureHintText}>
          Swipe card left/right or double-tap to remove
        </Text>
      </View>

      {isLoading ? (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color="#2563EB" />
          <Text style={[styles.emptySub, { marginTop: 12 }]}>
            Loading your wishlist...
          </Text>
        </View>
      ) : isError ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconCircle}>
            <Ionicons name="cloud-offline-outline" size={44} color="#EF4444" />
          </View>
          <Text style={styles.emptyTitle}>Could not load wishlist</Text>
          <Text style={styles.emptySub}>
            Please check your connection and try again.
          </Text>
          <Pressable style={styles.exploreBtn} onPress={() => refetch()}>
            <Text style={styles.exploreBtnText}>Retry</Text>
            <Ionicons name="refresh" size={18} color="#FFFFFF" />
          </Pressable>
        </View>
      ) : wishlist.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconCircle}>
            <Ionicons name="heart-dislike-outline" size={48} color="#94A3B8" />
          </View>
          <Text style={styles.emptyTitle}>Your Wishlist is Empty</Text>
          <Text style={styles.emptySub}>
            Explore our collection and save your favorite sneakers!
          </Text>
          <Pressable
            style={styles.exploreBtn}
            onPress={() => navigation.navigate('HomeStack')}
          >
            <Text style={styles.exploreBtnText}>Start Shopping</Text>
            <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
          </Pressable>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={isFetching && !isLoading} onRefresh={refetch} />
          }
        >
          {wishlist.map((item) => (
            <SwipeableWishlistItem
              key={item.id}
              product={item}
              onDismiss={(id) => removeFromWishlist(id)}
              onPress={handleProductPress}
              onAddToCart={handleAddToCart}
            />
          ))}
        </ScrollView>
      )}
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  headerCount: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '600',
  },
  gestureHintBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    backgroundColor: '#F1F5F9',
  },
  gestureHintText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  listContent: {
    padding: 16,
    gap: 12,
    paddingBottom: 40,
  },
  swipeContainer: {
    position: 'relative',
    borderRadius: 16,
    overflow: 'hidden',
  },
  backgroundDelete: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FEE2E2',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    borderRadius: 16,
  },
  deleteText: {
    color: '#EF4444',
    fontWeight: '600',
    fontSize: 13,
  },
  itemCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
    alignItems: 'center',
  },
  itemImage: {
    width: 90,
    height: 90,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
  },
  itemInfo: {
    flex: 1,
    marginLeft: 14,
  },
  itemBrand: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2563EB',
    textTransform: 'uppercase',
  },
  itemName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 2,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 4,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },
  moveToCartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#0F172A',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  moveToCartText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  removeIconBtn: {
    padding: 6,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyIconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  emptySub: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
  },
  exploreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#2563EB',
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 14,
    marginTop: 22,
  },
  exploreBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
