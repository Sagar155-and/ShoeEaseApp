
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TextInput,
  Pressable
} from 'react-native';

import { useState } from 'react';
import ProductCard from './components/ProductCard';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { HomeStackParamList } from '../navigation/types';
import ResponsiveProductCard from './components/ResponsiveProductCard';

type HomeScreenProps = NativeStackScreenProps<
  HomeStackParamList,
  'Home'
>;

export default function HomeScreen({
  route,
  navigation,
}: HomeScreenProps) {
  const { userName } = route.params;

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <Header userName={userName} />

      <SearchBar />

      <SectionHeading />

      <FeaturedProducts
        onProductPress={(productId, productName) =>
          navigation.navigate('ProductDetails', {
            productId,
            productName,
          })
        }
      />

      <ProductLayout />

      <ProductImage />
      <ProductImage />
      <ProductImage />
    </ScrollView>
  );
}

// Header

type HeaderProps = {
  userName: string;
};

function Header({ userName }: HeaderProps) {
  return (
    <View>
      <Text>Welcome, {userName}</Text>
    </View>
  );
}

// Search Bar

function SearchBar() {
  const [searchText, setSearchText] = useState('');

  return (
    <View>
      <TextInput
        style={styles.searchBar}
        placeholder="Search shoes..."
        value={searchText}
        onChangeText={setSearchText}
        keyboardType="default"
      />

      <Text>You searched: {searchText}</Text>
    </View>
  );
}

// Section Heading

function SectionHeading() {
  return (
    <View>
      <Text>Featured Products</Text>
    </View>
  );
}

// Featured Products

type FeaturedProductsProps = {
  onProductPress: (
    productId: string,
    productName: string
  ) => void;
};

function FeaturedProducts({
  onProductPress,
}: FeaturedProductsProps) {
  return (
    <View>
      <ResponsiveProductCard
        name="Nike Air Max"
        price={4999}
        imageUrl="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400"
      />
      <ProductCard
        productName="Adidas Ultraboost"
        brand="Adidas"
        price={5999}
        onPress={() =>
          onProductPress('shoe-002', 'Adidas Ultraboost')
        }
      />
    </View>
  );
}

// Product Layout

function ProductLayout() {
  return (
    <View style={styles.productContainer}>
      <View style={styles.Product}>
        <Text>PUMA</Text>
      </View>

      <View style={styles.Product}>
        <Text>ADIDAS</Text>
      </View>

      <View style={styles.Product}>
        <Text>NIKE</Text>
      </View>
    </View>
  );
}

function ProductImage() {
  return (
    <View style={styles.imageContainer}>
      <Image
        source={{
          uri: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
        }}
        style={styles.networkImage}
        resizeMode="contain"
      />

      <Pressable style={styles.favoriteButton}>
        <Text>❤️</Text>
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    padding: 60,
    alignItems: 'center',
  },

  searchBar: {
    width: 300,
    height: 40,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 10,
    paddingHorizontal: 10,
  },

  networkImage: {
    height: 200,
    width: 200,
    borderRadius: 10,
  },

  Product: {
    padding: 20,
    backgroundColor: '#E2E8F0',
    margin: 5,
  },

  productContainer: {
    flexDirection: 'row',
  },

  imageContainer: {
  width: 200,
  height: 200,
  position: 'relative',
},

favoriteButton: {
  position: 'absolute',
  top: 10,
  right: 10,
  backgroundColor: '#FFFFFF',
  padding: 8,
  borderRadius: 20,
},
});
