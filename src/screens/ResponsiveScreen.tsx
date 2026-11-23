
import {
    View,
    ScrollView,
    Text,
    StyleSheet,
    Pressable,
    Image,
    TextInput,
    Alert,
    Modal,
    useWindowDimensions,
    ToastAndroid,
    Platform,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";

// TYPES

type Product = {
    name: string;
    category: string;
    price: string;
    image: string;
};

type ResponsiveConfig = {
    isTablet: boolean;
    isLandscape: boolean;
    cardWidth: number | '100%';
    heroDirection: 'row' | 'column';
    contentWidth: string;
    imageWidth: string;
};

type HeroBannerProps = {
    responsive: ResponsiveConfig;
};

type ProductCardProps = Product & {
    onPress: () => void;
    responsive: ResponsiveConfig;
};

// DATA

const categories = [
    'Running Shoes',
    'Casual Shoes',
    'Sports Shoes',
    'Formal Shoes',
];

const products: Product[] = [
    {
        name: 'Nike Air Max',
        category: "Men's Running Shoes",
        price: '$120',
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500',
    },
    {
        name: 'Adidas Ultraboost',
        category: 'Running Shoes',
        price: '$140',
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500',
    },
    {
        name: 'Puma RS-X',
        category: 'Casual Shoes',
        price: '$100',
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500',
    },
    {
        name: 'Nike Revolution',
        category: 'Sports Shoes',
        price: '$90',
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500',
    },
    {
        name: 'Adidas Ultraboost',
        category: 'Running Shoes',
        price: '$140',
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500',
    },
    {
        name: 'Puma RS-X',
        category: 'Casual Shoes',
        price: '$100',
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500',
    },
    {
        name: 'Adidas Ultraboost',
        category: 'Running Shoes',
        price: '$140',
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500',
    },
    {
        name: 'Puma RS-X',
        category: 'Casual Shoes',
        price: '$100',
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500',
    },
];

// MAIN SCREEN

export default function ResponsiveScreen() {
    const { width, height } = useWindowDimensions();

    const [selectedProduct, setSelectedProduct] =
        useState<Product | null>(null);

    const [isFilterVisible, setIsFilterVisible] = useState(false);

    const [selectedCategory, setSelectedCategory] =
        useState('Running Shoes');

    const [isDropdownVisible, setIsDropdownVisible] = useState(false);

    // PRODUCT GRID MEASUREMENT

    const [productListWidth, setProductListWidth] = useState(0);

    const GRID_GAP = 12;
    const MIN_CARD_WIDTH = 150;

    const columnCount = productListWidth > 0
        ? Math.max(
            1,
            Math.floor(
                (productListWidth + GRID_GAP) /
                (MIN_CARD_WIDTH + GRID_GAP)
            )
        )
        : 1;

    const cardWidth: number | '100%' = productListWidth > 0
        ? (
            productListWidth -
            GRID_GAP * (columnCount - 1)
        ) / columnCount
        : '100%';

    // RESPONSIVE CONFIGURATION

    const responsive: ResponsiveConfig = {
        isTablet: width >= 768,
        isLandscape: width > height,
        cardWidth,
        heroDirection: width >= 768 ? 'row' : 'column',
        contentWidth: width >= 768 ? '50%' : '100%',
        imageWidth: width >= 768 ? '40%' : '100%',
    };

    console.log('Width:', width, 'Height:', height);
    console.log('Product columns:', columnCount);
    console.log('Card width:', cardWidth);

    return (
        <SafeAreaView style={styles.screen}>

            {/* PRODUCT DETAILS DIALOG */}

            <Modal
                visible={selectedProduct !== null}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setSelectedProduct(null)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.dialogContainer}>

                        {selectedProduct && (
                            <>
                                <Image
                                    source={{ uri: selectedProduct.image }}
                                    style={styles.dialogImage}
                                    resizeMode="contain"
                                />

                                <Text style={styles.productName}>
                                    {selectedProduct.name}
                                </Text>

                                <Text style={styles.productCategory}>
                                    {selectedProduct.category}
                                </Text>

                                <Text style={styles.productPrice}>
                                    {selectedProduct.price}
                                </Text>

                                <Pressable
                                    style={styles.closeButton}
                                    onPress={() => setSelectedProduct(null)}
                                >
                                    <Text style={styles.closeButtonText}>
                                        Close
                                    </Text>
                                </Pressable>
                            </>
                        )}

                    </View>
                </View>
            </Modal>

            {/* FILTER BOTTOM SHEET */}

            <Modal
                visible={isFilterVisible}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setIsFilterVisible(false)}
            >
                <View style={styles.bottomSheetOverlay}>
                    <View style={styles.bottomSheetContainer}>

                        <View style={styles.bottomSheetHeader}>
                            <Text style={styles.sectionTitle}>
                                Filter Shoes
                            </Text>

                            <Pressable
                                onPress={() => setIsFilterVisible(false)}
                            >
                                <Ionicons
                                    name="close"
                                    size={26}
                                    color="#172554"
                                />
                            </Pressable>
                        </View>

                        <Text style={styles.heroDescription}>
                            Choose your preferences
                        </Text>

                        <Pressable
                            style={styles.shopButton}
                            onPress={() => setIsFilterVisible(false)}
                        >
                            <Text style={styles.shopButtonText}>
                                Apply Filters
                            </Text>
                        </Pressable>

                    </View>
                </View>
            </Modal>

            {/* MAIN SCROLL CONTENT */}

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                <View style={styles.content}>

                    <Header />

                    <HeroBanner responsive={responsive} />

                    <SearchBar
                        onFilterPress={() => setIsFilterVisible(true)}
                    />

                    {/* SECTION HEADER */}

                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>
                            Featured Shoes
                        </Text>

                        <Pressable>
                            <Text style={styles.viewAllText}>
                                View All
                            </Text>
                        </Pressable>
                    </View>

                    {/* DYNAMIC PRODUCT GRID */}

                    <View
                        style={styles.productList}
                        onLayout={(event) => {
                            setProductListWidth(
                                event.nativeEvent.layout.width
                            );
                        }}
                    >
                        {products.map((product, index) => (
                            <ProductCard
                                key={`${product.name}-${index}`}
                                {...product}
                                responsive={responsive}
                                onPress={() => setSelectedProduct(product)}
                            />
                        ))}
                    </View>

                    {/* CATEGORY DROPDOWN */}

                    <View style={styles.dropdownContainer}>

                        <Pressable
                            style={styles.dropdownButton}
                            onPress={() =>
                                setIsDropdownVisible(!isDropdownVisible)
                            }
                        >
                            <Text>{selectedCategory}</Text>

                            <Ionicons
                                name={
                                    isDropdownVisible
                                        ? 'chevron-up'
                                        : 'chevron-down'
                                }
                                size={20}
                                color="#172554"
                            />
                        </Pressable>

                        {isDropdownVisible && (
                            <View style={styles.dropdownOptions}>
                                {categories.map((category) => (
                                    <Pressable
                                        key={category}
                                        style={styles.dropdownItem}
                                        onPress={() => {
                                            setSelectedCategory(category);
                                            setIsDropdownVisible(false);
                                        }}
                                    >
                                        <Text>{category}</Text>
                                    </Pressable>
                                ))}
                            </View>
                        )}

                    </View>

                </View>
            </ScrollView>

        </SafeAreaView>
    );
}

// HEADER

function Header() {
    return (
        <View style={styles.header}>

            <View style={styles.logoContainer}>
                <Text style={styles.logoIcon}>👟</Text>
                <Text style={styles.logoText}>ShoeEase</Text>
            </View>

            <View style={styles.headerActions}>
                <Pressable>
                    <Ionicons
                        name="search-outline"
                        size={28}
                        color="#172554"
                    />
                </Pressable>

                <Pressable>
                    <Ionicons
                        name="cart-outline"
                        size={28}
                        color="#172554"
                    />
                </Pressable>

                <Pressable>
                    <Ionicons
                        name="person-circle-outline"
                        size={28}
                        color="#172554"
                    />
                </Pressable>
            </View>

        </View>
    );
}

// HERO BANNER

function HeroBanner({ responsive }: HeroBannerProps) {

    const handleExplore = () => {
        if (Platform.OS === 'android') {
            ToastAndroid.show(
                'Shopping feature coming soon',
                ToastAndroid.SHORT
            );
        } else {
            Alert.alert(
                'Explore Shoes',
                'Shopping feature coming soon'
            );
        }
    };

    return (
        <View
            style={[
                styles.heroBanner,
                {
                    flexDirection: responsive.heroDirection,
                },
            ]}
        >

            <View
                style={[
                    styles.heroContent,
                    {
                        width: responsive.contentWidth,
                    },
                ]}
            >
                <Text style={styles.heroTitle}>
                    Step Into Comfort
                </Text>

                <Text style={styles.heroDescription}>
                    Discover your next favourite pair.
                </Text>

                <Pressable
                    style={styles.shopButton}
                    onPress={handleExplore}
                >
                    <Text style={styles.shopButtonText}>
                        Explore Collection
                    </Text>

                    <Ionicons
                        name="arrow-forward"
                        size={18}
                        color="#FFFFFF"
                    />
                </Pressable>
            </View>

            <View
                style={[
                    styles.heroImageContainer,
                    {
                        width: responsive.imageWidth,
                    },
                ]}
            >
                <Image
                    source={require('../assets/logo.png')}
                    style={styles.heroImage}
                    resizeMode="cover"
                />
            </View>

        </View>
    );
}

// SEARCH BAR

type SearchBarProps = {
    onFilterPress: () => void;
};

function SearchBar({ onFilterPress }: SearchBarProps) {
    return (
        <View style={styles.searchContainer}>

            <Ionicons
                name="search-outline"
                size={22}
                color="#64748B"
            />

            <TextInput
                placeholder="Search shoes..."
                placeholderTextColor="#94A3B8"
                style={styles.searchInput}
            />

            <Pressable onPress={onFilterPress}>
                <Ionicons
                    name="options-outline"
                    size={22}
                    color="#172554"
                />
            </Pressable>

        </View>
    );
}

// PRODUCT CARD

function ProductCard({
    name,
    category,
    price,
    image,
    onPress,
    responsive,
}: ProductCardProps) {
    return (
        <Pressable
            style={[
                styles.productCard,
                {
                    width: responsive.cardWidth,
                },
            ]}
            onPress={onPress}
        >
            <Image
                source={{ uri: image }}
                style={styles.productImage}
                resizeMode="cover"
            />

            <View style={styles.productDetails}>
                <Text style={styles.productName}>
                    {name}
                </Text>

                <Text style={styles.productCategory}>
                    {category}
                </Text>

                <Text style={styles.productPrice}>
                    {price}
                </Text>
            </View>

        </Pressable>
    );
}

const styles = StyleSheet.create({

    screen: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },

    content: {
        flex: 1,
        width: '100%',
        alignSelf: 'center',
        paddingHorizontal: 16,
    },

    header: {
        marginHorizontal: -16,
        paddingHorizontal: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    logoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },

    logoIcon: {
        fontSize: 40,
        fontWeight: 'bold',
        color: '#163B78',
    },

    logoText: {
        fontSize: 26,
        fontWeight: 'bold',
        color: '#163B78',
    },

    headerActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 20,
    },

    heroBanner: {
        width: '100%',
        marginTop: 20,
        padding: 16,
        backgroundColor: '#E8F2FF',
        borderRadius: 16,
        gap: 16,
    },

    heroContent: {
        padding: 4,
    },

    heroImageContainer: {
        backgroundColor: '#FFFFFF',
        borderRadius: 24,
    },

    heroImage: {
        width: '100%',
        height: 150,
        backgroundColor: '#F1F5F9',
        borderRadius: 12,
    },

    heroTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#172554',
        lineHeight: 30,
    },

    heroDescription: {
        fontSize: 14,
        color: '#334155',
        lineHeight: 20,
        marginTop: 8,
    },

    shopButton: {
        backgroundColor: '#2563EB',
        paddingHorizontal: 18,
        paddingVertical: 11,
        borderRadius: 8,
        alignSelf: 'flex-start',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginTop: 16,
        minHeight: 42,
    },

    shopButtonText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '600',
    },

    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: 14,
        minHeight: 50,
        marginTop: 20,
    },

    searchInput: {
        flex: 1,
        marginLeft: 10,
        fontSize: 14,
    },

    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 28,
        marginBottom: 16,
    },

    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#172554',
    },

    viewAllText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#2563EB',
    },

    // DYNAMIC PRODUCT GRID

    productList: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'flex-start',
        columnGap: 12,
        rowGap: 12,
    },

    productCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        padding: 6,
    },

    productImage: {
        width: '100%',
        aspectRatio: 1.8,
        backgroundColor: '#F1F5F9',
        borderRadius: 8,
    },

    productDetails: {
        marginTop: 7,
    },

    productName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#172554',
    },

    productCategory: {
        fontSize: 13,
        color: '#64748B',
        marginTop: 4,
    },

    productPrice: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#2563EB',
        marginTop: 8,
    },

    scrollContent: {
        flexGrow: 1,
    },

    // PRODUCT DIALOG

    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },

    dialogContainer: {
        width: '100%',
        maxWidth: 360,
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 20,
    },

    dialogImage: {
        width: '100%',
        height: 180,
    },

    closeButton: {
        backgroundColor: '#2563EB',
        padding: 12,
        borderRadius: 8,
        marginTop: 16,
        alignItems: 'center',
    },

    closeButtonText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
    },

    // BOTTOM SHEET

    bottomSheetOverlay: {
        flex: 1,
        justifyContent: 'flex-end',
    },

    bottomSheetContainer: {
        backgroundColor: '#FFFFFF',
        padding: 20,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        minHeight: 350,
    },

    bottomSheetHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },

    // DROPDOWN

    dropdownContainer: {
        marginVertical: 12,
    },

    dropdownButton: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 14,
        borderWidth: 1,
        borderColor: '#CBD5E1',
        borderRadius: 10,
    },

    dropdownOptions: {
        marginTop: 5,
        borderWidth: 1,
        borderColor: '#CBD5E1',
        borderRadius: 10,
        backgroundColor: '#FFFFFF',
    },

    dropdownItem: {
        padding: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#E2E8F0',
    },
});
