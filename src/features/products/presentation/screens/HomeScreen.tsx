
import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TextInput,
  Pressable,
  Modal,
  useWindowDimensions,
  Platform,
  ToastAndroid,
  Alert,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { HomeStackParamList } from '../../../../navigation/types';
import type { ProductEntity } from '../../../../features/products/domain/entities/product.entity';
import { carouselShoes } from '../../../../core/constants/CarouselData';
import { useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import ProductSkeleton from '../../../../screens/components/ProductSkeleton';
import { useHomeViewModel } from '../../../../features/products/presentation/hooks/viewmodels/useHomeViewModel.';

type HomeScreenProps = NativeStackScreenProps<HomeStackParamList, 'Home'>;

const categories = ['All', 'Men', 'Women', 'Kids'];
const sortOptions = ['Popular', 'Price', 'Newest'];
const brands = ['All', 'Nike', 'Adidas', 'Puma', 'Reebok', 'New Balance'];

export default function HomeScreen({ route, navigation }: HomeScreenProps) {

  const {
    products,
    isLoading,
    isError,
    refetch,

    wishlist,
    toggleWishlist,
    isInWishlist,
    addToCart,
    cartCount,
    user,
  } = useHomeViewModel();

  const userName = route?.params?.userName || user?.fullName || 'Sagar';

  const { width } = useWindowDimensions();

  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSort, setSelectedSort] = useState('Popular');
  const [selectedBrand, setSelectedBrand] = useState('All');

  const [activeCarouselIndex, setActiveCarouselIndex] = useState(0);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<ProductEntity | null>(null);

  const [productListWidth, setProductListWidth] = useState(0);
  const [showSkeleton, setShowSkeleton] = useState(false);

  const GRID_GAP = 12;
  const MIN_CARD_WIDTH = 160;

  const columnCount =
    productListWidth > 0
      ? Math.max(
        1,
        Math.floor(
          (productListWidth + GRID_GAP) /
          (MIN_CARD_WIDTH + GRID_GAP)
        )
      )
      : 2;

  const cardWidth =
    productListWidth > 0
      ? (productListWidth - GRID_GAP * (columnCount - 1)) /
      columnCount
      : '48%';

  const filteredProducts = products.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchText.toLowerCase()) ||
      item.brand.toLowerCase().includes(searchText.toLowerCase()) ||
      item.category.toLowerCase().includes(searchText.toLowerCase());

    const matchesCategory =
      selectedCategory === 'All' ||
      item.targetAudience === selectedCategory;

    const matchesBrand =
      selectedBrand === 'All' ||
      item.brand.toLowerCase() === selectedBrand.toLowerCase();

    return matchesSearch && matchesCategory && matchesBrand;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (selectedSort === 'Price') {
      return a.price - b.price;
    }

    if (selectedSort === 'Newest') {
      return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
    }

    return (b.isPopular ? 1 : 0) - (a.isPopular ? 1 : 0);
  });

  const handleProductPress = (product: ProductEntity) => {
    navigation.navigate('ProductDetails', {
      productId: product.id,
      productName: product.name,
      price: product.price,
      image: product.image,
      brand: product.brand,
      category: product.category,
      description: product.description,
    });
  };

  const handleExplore = () => {
    if (Platform.OS === 'android') {
      ToastAndroid.show(
        'Check out our latest deals below!',
        ToastAndroid.SHORT
      );
    } else {
      Alert.alert(
        'Exclusive Sale',
        'Get up to 40% off on all trending styles today!'
      );
    }
  };

  const carouselCardWidth = Math.min(width * 0.82, 360);

  useFocusEffect(
    useCallback(() => {
      setShowSkeleton(true);

      const timer = setTimeout(() => {
        setShowSkeleton(false);
      }, 700);

      return () => {
        clearTimeout(timer);
      };
    }, [])
  );

  return (
    <SafeAreaView style={styles.safeArea}>

      <Modal
        visible={isDrawerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsDrawerOpen(false)}
      >
        <View style={styles.drawerOverlay}>
          <View
            style={[styles.drawer, { width: Math.min(width * 0.78, 300) },
            ]}
          >
            <View style={styles.drawerHeader}>
              <View style={styles.avatarCircle}>
                <Ionicons name="person" size={28} color="#2563EB" />
              </View>

              <Text style={styles.drawerUserName}>{userName}</Text>
              <Text style={styles.drawerUserEmail}>
                {user?.email ?? ''}
              </Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {[
                {
                  title: 'Home',
                  icon: 'home-outline',
                  action: () => setIsDrawerOpen(false),
                },
                {
                  title: 'Categories & Explore',
                  icon: 'grid-outline',
                  action: () => {
                    setIsDrawerOpen(false);
                    // @ts-ignore
                    navigation.navigate('Explore');
                  },
                },
                {
                  title: 'My Wishlist',
                  icon: 'heart-outline',
                  action: () => {
                    setIsDrawerOpen(false);
                    // @ts-ignore
                    navigation.navigate('Wishlist');
                  },
                },
                {
                  title: 'Shopping Cart',
                  icon: 'cart-outline',
                  action: () => {
                    setIsDrawerOpen(false);
                    // @ts-ignore
                    navigation.navigate('Cart');
                  },
                },
                {
                  title: 'My Profile',
                  icon: 'person-outline',
                  action: () => {
                    setIsDrawerOpen(false);
                    // @ts-ignore
                    navigation.navigate('Profile');
                  },
                },
                {
                  title: 'Support & Help',
                  icon: 'help-circle-outline',
                  action: () => {
                    setIsDrawerOpen(false);
                    Alert.alert(
                      'ShoeEase Support',
                      'Contact us 24/7 at support@shoeease.com'
                    );
                  },
                },
              ].map((item, index) => (
                <Pressable
                  key={index}
                  style={styles.drawerMenuItem}
                  onPress={item.action}
                >
                  <Ionicons
                    name={item.icon as any}
                    size={22}
                    color="#1E293B"
                  />
                  <Text style={styles.drawerMenuText}>
                    {item.title}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          <Pressable
            style={styles.drawerBackdrop}
            onPress={() => setIsDrawerOpen(false)}
          />
        </View>
      </Modal>
      <Modal
        visible={isFilterModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setIsFilterModalOpen(false)}
      >
        <View style={styles.sheetOverlay}>
          <View style={styles.sheetContainer}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Filter & Sort</Text>

              <Pressable
                onPress={() => setIsFilterModalOpen(false)}
                hitSlop={8}
              >
                <Ionicons
                  name="close-circle"
                  size={26}
                  color="#64748B"
                />
              </Pressable>
            </View>

            <Text style={styles.sheetSubheading}>
              Gender / Audience
            </Text>

            <View style={styles.filterChipRow}>
              {categories.map((cat) => (
                <Pressable
                  key={cat}
                  style={[
                    styles.filterChip,
                    selectedCategory === cat &&
                    styles.activeFilterChip,
                  ]}
                  onPress={() => setSelectedCategory(cat)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      selectedCategory === cat &&
                      styles.activeFilterChipText,
                    ]}
                  >
                    {cat}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.sheetSubheading}>Brand</Text>

            <View style={styles.filterChipRow}>
              {brands.map((brand) => (
                <Pressable
                  key={brand}
                  style={[
                    styles.filterChip,
                    selectedBrand === brand &&
                    styles.activeFilterChip,
                  ]}
                  onPress={() => setSelectedBrand(brand)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      selectedBrand === brand &&
                      styles.activeFilterChipText,
                    ]}
                  >
                    {brand}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Pressable
              style={styles.applyFilterButton}
              onPress={() => setIsFilterModalOpen(false)}
            >
              <Text style={styles.applyFilterButtonText}>
                Apply Filters
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal
        visible={quickViewProduct !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setQuickViewProduct(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.dialogCard}>
            {quickViewProduct && (
              <>
                <Image
                  source={{ uri: quickViewProduct.image }}
                  style={styles.dialogImage}
                  resizeMode="contain"
                />

                <Text style={styles.dialogTitle}>
                  {quickViewProduct.name}
                </Text>

                <Text style={styles.dialogCategory}>
                  {quickViewProduct.brand} • {quickViewProduct.category}
                </Text>

                <Text style={styles.dialogPrice}>
                  ₹{quickViewProduct.price}
                </Text>

                <Text
                  style={styles.dialogDescription}
                  numberOfLines={3}
                >
                  {quickViewProduct.description}
                </Text>

                <View style={styles.dialogButtonRow}>
                  <Pressable
                    style={styles.dialogViewButton}
                    onPress={() => {
                      const product = quickViewProduct;
                      setQuickViewProduct(null);
                      handleProductPress(product);
                    }}
                  >
                    <Text style={styles.dialogViewButtonText}>
                      Full Details
                    </Text>
                  </Pressable>

                  <Pressable
                    style={styles.dialogCloseButton}
                    onPress={() => setQuickViewProduct(null)}
                  >
                    <Text style={styles.dialogCloseButtonText}>
                      Close
                    </Text>
                  </Pressable>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <Pressable
            style={styles.iconButton}
            onPress={() => setIsDrawerOpen(true)}
            hitSlop={8}
          >
            <Ionicons
              name="menu-outline"
              size={26}
              color="#0F172A"
            />
          </Pressable>

          <View style={styles.greetingContainer}>
            <Text style={styles.greetingSub}>Hello</Text>
            <Text style={styles.greetingName} numberOfLines={1}>
              {userName}
            </Text>
          </View>

          <View style={styles.topRightActions}>
            <Pressable
              style={styles.iconButton}
              // @ts-ignore
              onPress={() => navigation.navigate('Wishlist')}
              hitSlop={8}
            >
              <Ionicons
                name="heart-outline"
                size={24}
                color="#0F172A"
              />

              {wishlist.length > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {wishlist.length}
                  </Text>
                </View>
              )}

            </Pressable>

            <Pressable
              style={styles.iconButton}
              // @ts-ignore
              onPress={() => navigation.navigate('Cart')}
              hitSlop={8}
            >
              <Ionicons
                name="cart-outline"
                size={24}
                color="#0F172A"
              />

              {cartCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {cartCount}
                  </Text>
                </View>
              )}
            </Pressable>
          </View>
        </View>

        <View style={styles.searchContainer}>
          <Ionicons
            name="search-outline"
            size={20}
            color="#64748B"
          />

          <TextInput
            style={styles.searchInput}
            placeholder="Search shoes, brands, styles..."
            placeholderTextColor="#94A3B8"
            value={searchText}
            onChangeText={setSearchText}
          />

          {searchText.length > 0 && (
            <Pressable
              onPress={() => setSearchText('')}
              hitSlop={8}
            >
              <Ionicons
                name="close-circle"
                size={18}
                color="#94A3B8"
              />
            </Pressable>
          )}

          <Pressable
            style={styles.filterTriggerButton}
            onPress={() => setIsFilterModalOpen(true)}
            hitSlop={8}
          >
            <Ionicons
              name="options-outline"
              size={20}
              color="#2563EB"
            />
          </Pressable>
        </View>

        <View style={styles.carouselSection}>
          <ScrollView
            horizontal
            pagingEnabled={false}
            showsHorizontalScrollIndicator={false}
            onScroll={(event) => {
              const offsetX = event.nativeEvent.contentOffset.x;
              const index = Math.round(
                offsetX / (carouselCardWidth + 12)
              );
              setActiveCarouselIndex(index);
            }}
            scrollEventThrottle={16}
          >
            {carouselShoes.map((item) => (
              <View
                key={item.id}
                style={[
                  styles.carouselCard,
                  {
                    width: carouselCardWidth,
                    backgroundColor: item.bgColor,
                  },
                ]}
              >
                <View style={styles.carouselTextContainer}>
                  <View style={styles.carouselBadge}>
                    <Text style={styles.carouselBadgeText}>
                      {item.badge}
                    </Text>
                  </View>

                  <Text style={styles.carouselTitle}>
                    {item.name}
                  </Text>

                  <Text style={styles.carouselTagline}>
                    {item.tagline}
                  </Text>

                  <Text style={styles.carouselPrice}>
                    {item.price}
                  </Text>

                  <Pressable
                    style={styles.carouselShopButton}
                    onPress={handleExplore}
                  >
                    <Text style={styles.carouselShopButtonText}>
                      Shop Now
                    </Text>
                    <Ionicons
                      name="arrow-forward"
                      size={16}
                      color="#FFFFFF"
                    />
                  </Pressable>
                </View>

                <Image
                  source={{ uri: item.image }}
                  style={styles.carouselImage}
                  resizeMode="contain"
                />
              </View>
            ))}
          </ScrollView>

          <View style={styles.paginationRow}>
            {carouselShoes.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.paginationDot,
                  activeCarouselIndex === index &&
                  styles.paginationDotActive,
                ]}
              />
            ))}
          </View>
        </View>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Categories</Text>
        </View>

        <View style={styles.categoryTabsContainer}>
          {categories.map((category) => (
            <Pressable
              key={category}
              style={[
                styles.categoryTab,
                selectedCategory === category &&
                styles.categoryTabActive,
              ]}
              onPress={() => setSelectedCategory(category)}
            >
              <Text
                style={[
                  styles.categoryTabText,
                  selectedCategory === category &&
                  styles.categoryTabTextActive,
                ]}
              >
                {category}
              </Text>
            </Pressable>
          ))}
        </View>


        <View style={styles.sortContainer}>
          <Text style={styles.sortLabel}>Sort By:</Text>

          <View style={styles.segmentedControl}>
            {sortOptions.map((option) => (
              <Pressable
                key={option}
                style={[
                  styles.segment,
                  selectedSort === option && styles.segmentActive,
                ]}
                onPress={() => setSelectedSort(option)}
              >
                <Text
                  style={[
                    styles.segmentText,
                    selectedSort === option &&
                    styles.segmentTextActive,
                  ]}
                >
                  {option}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>


        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.brandRow}
        >
          {brands.map((brand) => (
            <Pressable
              key={brand}
              style={[
                styles.brandPill,
                selectedBrand === brand && styles.brandPillActive,
              ]}
              onPress={() => setSelectedBrand(brand)}
            >
              <Text
                style={[
                  styles.brandPillText,
                  selectedBrand === brand &&
                  styles.brandPillTextActive,
                ]}
              >
                {brand}
              </Text>
            </Pressable>
          ))}
        </ScrollView>


        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>
            Shoes ({sortedProducts.length})
          </Text>
          <Text style={styles.sectionSub}>Showing all styles</Text>
        </View>

        {isLoading || showSkeleton ? (
          <View>
            <ProductSkeleton cardWidth={cardWidth} count={4} />

            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>
                Loading products...
              </Text>
            </View>
          </View>
        ) : isError ? (
          <View style={styles.emptyContainer}>
            <Ionicons
              name="cloud-offline-outline"
              size={48}
              color="#EF4444"
            />
            <Text style={styles.emptyTitle}>
              Unable to Load Products
            </Text>
            <Text style={styles.emptySubtitle}>
              Please check your connection and try again.
            </Text>
            <Pressable
              style={styles.retryButton}
              onPress={() => refetch()}
            >
              <Text style={styles.retryButtonText}>Try Again</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <View
              style={styles.productGridContainer}
              onLayout={(event) => {
                setProductListWidth(event.nativeEvent.layout.width)
              }}
            >
              <View style={styles.productGrid}>
                {sortedProducts.map((product) => {
                  const isFaved = isInWishlist(product.id);

                  return (
                    <View
                      key={product.id}
                      style={[
                        styles.cardWrapper,
                        { width: cardWidth as any },
                      ]}
                    >
                      <Pressable
                        style={styles.card}
                        onPress={() => handleProductPress(product)}
                      >
                        <View style={styles.cardImageContainer}>
                          <Image
                            source={{ uri: product.image }}
                            style={styles.cardImage}
                            resizeMode="cover"
                          />

                          <Pressable
                            style={[
                              styles.favoriteIconWrapper,
                              isFaved &&
                              styles.favoriteIconWrapperActive,
                            ]}
                            onPress={(event) => {
                              event.stopPropagation();
                              toggleWishlist(product);
                            }}
                            hitSlop={6}
                          >
                            <Ionicons
                              name={
                                isFaved ? 'heart' : 'heart-outline'
                              }
                              size={18}
                              color={
                                isFaved ? '#EF4444' : '#64748B'
                              }
                            />
                          </Pressable>

                          <Pressable
                            style={styles.quickViewButton}
                            onPress={(event) => {
                              event.stopPropagation();
                              setQuickViewProduct(product);
                            }}
                            hitSlop={6}
                          >
                            <Ionicons
                              name="eye-outline"
                              size={16}
                              color="#0F172A"
                            />
                          </Pressable>
                        </View>

                        <View style={styles.cardDetails}>
                          <Text style={styles.cardBrand}>
                            {product.brand}
                          </Text>

                          <Text
                            style={styles.cardName}
                            numberOfLines={1}
                          >
                            {product.name}
                          </Text>

                          <View style={styles.ratingRow}>
                            <Ionicons
                              name="star"
                              size={14}
                              color="#F59E0B"
                            />
                            <Text style={styles.ratingText}>
                              {product.rating}
                            </Text>
                            <Text style={styles.reviewsText}>
                              ({product.reviewsCount})
                            </Text>
                          </View>

                          <View style={styles.priceRow}>
                            <Text style={styles.cardPrice}>
                              ₹{product.price}
                            </Text>

                            {product.originalPrice && (
                              <Text style={styles.originalPrice}>
                                ₹{product.originalPrice}
                              </Text>
                            )}
                          </View>

                          <Pressable
                            style={styles.addToCartButton}
                            onPress={(event) => {
                              event.stopPropagation();
                              addToCart(product);

                              if (Platform.OS === 'android') {
                                ToastAndroid.show(
                                  `${product.name} added to cart!`,
                                  ToastAndroid.SHORT
                                );
                              } else {
                                Alert.alert(
                                  'Added',
                                  `${product.name} added to cart!`
                                );
                              }
                            }}
                          >
                            <Ionicons
                              name="bag-add-outline"
                              size={16}
                              color="#FFFFFF"
                            />
                            <Text style={styles.addToCartText}>
                              Add to Cart
                            </Text>
                          </Pressable>
                        </View>
                      </Pressable>
                    </View>
                  );
                })}
              </View>

              {sortedProducts.length === 0 && (
                <View style={styles.emptyContainer}>
                  <Ionicons
                    name="search"
                    size={48}
                    color="#94A3B8"
                  />
                  <Text style={styles.emptyTitle}>
                    No Shoes Found
                  </Text>
                  <Text style={styles.emptySubtitle}>
                    Try adjusting your search terms or filters.
                  </Text>
                </View>
              )}
            </View>
          </>
        )}
      </ScrollView>


      <Pressable
        style={styles.fab}
        // @ts-ignore
        onPress={() => navigation.navigate('Cart')}
      >
        <Ionicons name="cart" size={24} color="#FFFFFF" />

        {cartCount > 0 && (
          <View style={styles.fabBadge}>
            <Text style={styles.fabBadgeText}>{cartCount}</Text>
          </View>
        )}
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContainer: {
    padding: 16,
    paddingBottom: 90,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  greetingContainer: {
    flex: 1,
    marginLeft: 12,
  },
  greetingSub: {
    fontSize: 13,
    color: '#64748B',
  },
  greetingName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  topRightActions: {
    flexDirection: 'row',
    gap: 8,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 50,
    marginBottom: 18,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    marginLeft: 8,
    color: '#0F172A',
  },
  filterTriggerButton: {
    marginLeft: 8,
    padding: 6,
  },
  carouselSection: {
    marginBottom: 20,
  },
  carouselCard: {
    flexDirection: 'row',
    borderRadius: 18,
    padding: 16,
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  carouselTextContainer: {
    flex: 1,
    paddingRight: 8,
  },
  carouselBadge: {
    backgroundColor: '#2563EB',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 6,
  },
  carouselBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  carouselTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  carouselTagline: {
    fontSize: 12,
    color: '#475569',
    marginTop: 2,
  },
  carouselPrice: {
    fontSize: 16,
    fontWeight: '800',
    color: '#2563EB',
    marginTop: 6,
  },
  carouselShopButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#0F172A',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    marginTop: 10,
    alignSelf: 'flex-start',
  },
  carouselShopButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  carouselImage: {
    width: 120,
    height: 100,
  },
  paginationRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
  },
  paginationDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#CBD5E1',
  },
  paginationDotActive: {
    width: 18,
    backgroundColor: '#2563EB',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  sectionSub: {
    fontSize: 13,
    color: '#64748B',
  },
  categoryTabsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  categoryTab: {
    flex: 1,
    paddingVertical: 9,
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  categoryTabActive: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  categoryTabText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  categoryTabTextActive: {
    color: '#FFFFFF',
  },
  sortContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sortLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
    marginRight: 8,
  },
  segmentedControl: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 10,
    padding: 3,
  },
  segment: {
    flex: 1,
    paddingVertical: 6,
    alignItems: 'center',
    borderRadius: 8,
  },
  segmentActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
    elevation: 2,
  },
  segmentText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748B',
  },
  segmentTextActive: {
    color: '#2563EB',
    fontWeight: '700',
  },
  brandRow: {
    gap: 8,
    marginBottom: 16,
  },
  brandPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  brandPillActive: {
    backgroundColor: '#0F172A',
    borderColor: '#0F172A',
  },
  brandPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  brandPillTextActive: {
    color: '#FFFFFF',
  },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  productGridContainer: {
    width: '100%',
  },
  cardWrapper: {
    marginBottom: 8,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  cardImageContainer: {
    width: '100%',
    height: 140,
    backgroundColor: '#F1F5F9',
    position: 'relative',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  favoriteIconWrapper: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  favoriteIconWrapperActive: {
    backgroundColor: '#FEE2E2',
  },
  quickViewButton: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardDetails: {
    padding: 12,
  },
  cardBrand: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
    textTransform: 'uppercase',
  },
  cardName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 2,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  reviewsText: {
    fontSize: 11,
    color: '#94A3B8',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  cardPrice: {
    fontSize: 15,
    fontWeight: '800',
    color: '#2563EB',
  },
  originalPrice: {
    fontSize: 12,
    color: '#94A3B8',
    textDecorationLine: 'line-through',
  },
  addToCartButton: {
    backgroundColor: '#0F172A',
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    marginTop: 10,
  },
  addToCartText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
    textAlign: 'center',
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 12,
  },
  retryButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 16,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 30,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
  },
  fabBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  fabBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
  },

  // Drawer styles
  drawerOverlay: {
    flex: 1,
    flexDirection: 'row',
  },
  drawer: {
    height: '100%',
    backgroundColor: '#FFFFFF',
    padding: 20,
  },
  drawerBackdrop: {
    flex: 1,
  },
  drawerHeader: {
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    marginBottom: 16,
  },
  avatarCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  drawerUserName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  drawerUserEmail: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 8,
  },
  drawerMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 14,
  },
  drawerMenuText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1E293B',
  },

  // Filter sheet styles
  sheetOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 36,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  sheetSubheading: {
    fontSize: 14,
    fontWeight: '700',
    color: '#475569',
    marginTop: 12,
    marginBottom: 10,
  },
  filterChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  activeFilterChip: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  activeFilterChipText: {
    color: '#FFFFFF',
  },

  applyFilterButton: {
    backgroundColor: '#2563EB',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 24,
  },
  applyFilterButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

  // Quick view dialog
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  dialogCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
  },
  dialogImage: {
    width: '100%',
    height: 180,
    borderRadius: 12,
  },
  dialogTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F172A',
    marginTop: 12,
  },
  dialogCategory: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 4,
  },
  dialogPrice: {
    fontSize: 20,
    fontWeight: '800',
    color: '#2563EB',
    marginTop: 8,
  },
  dialogDescription: {
    fontSize: 13,
    color: '#475569',
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 8,
  },
  dialogButtonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
    width: '100%',
  },
  dialogViewButton: {
    flex: 1,
    backgroundColor: '#2563EB',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  dialogViewButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  dialogCloseButton: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  dialogCloseButtonText: {
    color: '#475569',
    fontWeight: '700',
  },
});
