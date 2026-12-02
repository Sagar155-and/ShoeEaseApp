import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Pressable,
  Image,
  TextInput,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { ProductEntity } from '../../domain/entities/product.entity';
import { useProductsQuery } from '../hooks/useProductsQuery';
import { useCartViewModel } from '../../../../features/cart/presentation/viewmodels/useCartViewModel';
import { useWishlistViewModel } from '../../../../features/wishlist/presentation/viewmodels/useWishlistViewModel';
import ProductSkeleton from '../../../../screens/components/ProductSkeleton';

const categories = ['All', 'Men', 'Women', 'Kids'];
const sortOptions = ['Popular', 'Price', 'Newest'];

export default function CategoryTabsScreen() {
  const {
    data: products = [],
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useProductsQuery();
  const { isInWishlist, toggleWishlist } = useWishlistViewModel();
  const { addToCart } = useCartViewModel();
  const navigation = useNavigation<any>();

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSort, setSelectedSort] = useState('Popular');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProducts = products.filter((item) => {
    const matchesCategory =
      selectedCategory === 'All' || item.targetAudience === selectedCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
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

  const renderItem = ({ item }: { item: ProductEntity }) => {
    const isFaved = isInWishlist(item.id);

    return (
      <Pressable
        style={styles.productCard}
        onPress={() => handleProductPress(item)}
      >
        <Image
          source={{ uri: item.image }}
          style={styles.productImage}
          resizeMode="cover"
        />

        <View style={styles.cardDetails}>
          <View style={styles.brandRow}>
            <Text style={styles.productBrand}>{item.brand}</Text>
            <Pressable
              onPress={() => toggleWishlist(item)}
              hitSlop={8}
            >
              <Ionicons
                name={isFaved ? 'heart' : 'heart-outline'}
                size={20}
                color={isFaved ? '#EF4444' : '#94A3B8'}
              />
            </Pressable>
          </View>

          <Text style={styles.productName} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.categorySub}>{item.category}</Text>

          <View style={styles.priceRow}>
            <Text style={styles.productPrice}>₹{item.price}</Text>
            <Pressable
              style={styles.addBtn}
              onPress={() => addToCart(item)}
            >
              <Ionicons name="cart-outline" size={16} color="#FFFFFF" />
              <Text style={styles.addBtnText}>Add</Text>
            </Pressable>
          </View>
        </View>
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Explore & Categories</Text>
      </View>

      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={20} color="#64748B" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search all shoe categories..."
          placeholderTextColor="#94A3B8"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <Pressable onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={18} color="#94A3B8" />
          </Pressable>
        )}
      </View>

      {/* CATEGORY TABS */}
      <View style={styles.tabsContainer}>
        {categories.map((category) => (
          <Pressable
            key={category}
            style={[
              styles.tab,
              selectedCategory === category && styles.activeTab,
            ]}
            onPress={() => setSelectedCategory(category)}
          >
            <Text
              style={[
                styles.tabText,
                selectedCategory === category && styles.activeTabText,
              ]}
            >
              {category}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* SORT SEGMENTED CONTROL */}
      <View style={styles.sortSection}>
        <View style={styles.segmentContainer}>
          {sortOptions.map((option) => (
            <Pressable
              key={option}
              style={[
                styles.segment,
                selectedSort === option && styles.activeSegment,
              ]}
              onPress={() => setSelectedSort(option)}
            >
              <Text
                style={[
                  styles.segmentText,
                  selectedSort === option && styles.activeText,
                ]}
              >
                {option}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      
      {isLoading ? (
        <View style={styles.listContainer}>
          <ProductSkeleton count={6} cardWidth="48%" />
        </View>
      ) : isError ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="cloud-offline-outline" size={44} color="#EF4444" />
          <Text style={styles.emptyText}>Could not load products</Text>
          <Pressable
            style={[styles.addBtn, { marginTop: 14, paddingHorizontal: 18, paddingVertical: 10 }]}
            onPress={() => refetch()}
          >
            <Ionicons name="refresh" size={16} color="#FFFFFF" />
            <Text style={styles.addBtnText}>Retry</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={sortedProducts}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading}
              onRefresh={() => {
                refetch();
              }}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="file-tray-outline" size={44} color="#94A3B8" />
              <Text style={styles.emptyText}>No shoes found in this category</Text>
            </View>
          }
        />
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
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 14,
    paddingHorizontal: 14,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    color: '#0F172A',
  },
  tabsContainer: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    marginTop: 12,
  },
  tab: {
    flex: 1,
    paddingVertical: 9,
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  activeTab: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  tabText: {
    color: '#475569',
    fontWeight: '600',
    fontSize: 13,
  },
  activeTabText: {
    color: '#FFFFFF',
  },
  sortSection: {
    paddingHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
  },
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 10,
    padding: 3,
  },
  segment: {
    flex: 1,
    paddingVertical: 7,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeSegment: {
    backgroundColor: '#FFFFFF',
  },
  segmentText: {
    color: '#64748B',
    fontWeight: '500',
    fontSize: 12,
  },
  activeText: {
    color: '#2563EB',
    fontWeight: '700',
  },
  listContainer: {
    padding: 16,
    gap: 12,
  },
  productCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  productImage: {
    width: 95,
    height: 95,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
  },
  cardDetails: {
    flex: 1,
    marginLeft: 14,
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  productBrand: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2563EB',
    textTransform: 'uppercase',
  },
  productName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  categorySub: {
    fontSize: 12,
    color: '#64748B',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#0F172A',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    marginTop: 8,
    fontSize: 14,
    color: '#94A3B8',
  },
});
