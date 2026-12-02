
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    Image,
    useWindowDimensions,
    Pressable,
    Modal
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';

const shoes = [
    {
        id: '1',
        name: 'Nike Air Max',
        price: '$120',
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500',
    },
    {
        id: '2',
        name: 'Sports Sneakers',
        price: '$110',
        image: 'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=500',
    },
    {
        id: '3',
        name: 'Running Shoes',
        price: '$95',
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500',
    },
    {
        id: '4',
        name: 'Sports Sneakers',
        price: '$110',
        image: 'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=500',
    },

];

const accordionData = [
    {
        id: '1',
        title: 'Product Details',
        description: 'Comfortable running shoes with lightweight cushioning.',
    },
    {
        id: '2',
        title: 'Specifications',
        description: 'Material: Mesh\nSole: Rubber\nType: Running Shoes',
    },
    {
        id: '3',
        title: 'Customer Reviews',
        description: 'Rated 4.5 out of 5 by customers.',
    },
];

const menuItems = [
    { id: '1', title: 'Home', icon: 'home-outline' },
    { id: '2', title: 'Categories', icon: 'grid-outline' },
    { id: '3', title: 'My Orders', icon: 'bag-outline' },
    { id: '4', title: 'Wishlist', icon: 'heart-outline' },
    { id: '5', title: 'Settings', icon: 'settings-outline' },
    { id: '6', title: 'Wishlist', icon: 'heart-outline' },
    { id: '7', title: 'Settings', icon: 'settings-outline' },
];
export default function CarouselScreen() {
    const { width } = useWindowDimensions();

    const [activeIndex, setActiveIndex] = useState(0);
    const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const cardWidth = Math.min(width * 0.45, 280);
    const cardHeight = cardWidth * 0.9;
    return (
        <SafeAreaView style={styles.container}>
            <Pressable onPress={() => setIsMenuOpen(true)}>
                <Ionicons name="menu" size={28} color="#333" />
            </Pressable>
            <Text style={styles.title}>Explore Categories</Text>

            <ScrollView horizontal showsHorizontalScrollIndicator={false}
                onScroll={(event) => {
                    const offsetX = event.nativeEvent.contentOffset.x;
                    const index = Math.round(offsetX / (cardWidth + 12));
                    setActiveIndex(index);
                }}
            >
                {shoes.map((shoe) => (
                    <View
                        key={shoe.id}
                        style={[styles.card, { width: cardWidth, height: cardHeight }]}
                    >   <Image
                            source={{ uri: shoe.image }}
                            style={styles.shoeImage}
                            resizeMode='cover'
                        />
                        <Text style={styles.cardText}>{shoe.name}</Text>
                        <Text style={styles.price}>{shoe.price}</Text>
                    </View>
                ))}
            </ScrollView>
            <View style={styles.pagination}>
                {shoes.map((shoe, index) => (
                    <View
                        key={shoe.id}
                        style={[
                            styles.dot,
                            activeIndex === index && styles.activeDot,
                        ]}
                    />
                ))}
            </View>

            <View style={styles.accordionContainer}>
                {accordionData.map((item, index) => (
                    <View key={item.id} style={styles.accordionItem}>

                        <Pressable
                            style={styles.accordionHeader}
                            onPress={() =>
                                setExpandedIndex(
                                    expandedIndex === index ? null : index
                                )
                            }
                        >
                            <Text style={styles.accordionTitle}>
                                {item.title}
                            </Text>

                            <Text>
                                {expandedIndex === index ? '−' : '+'}
                            </Text>
                        </Pressable>

                        {expandedIndex === index && (
                            <Text style={styles.accordionDescription}>
                                {item.description}
                            </Text>
                        )}

                    </View>
                ))}
            </View>

            <Pressable
                style={styles.fab}
                onPress={() => console.log('Add to cart pressed')}
            >
                <Text style={styles.fabText}>+</Text>
            </Pressable>

            <Modal
                visible={isMenuOpen}
                transparent
                animationType="fade"
                onRequestClose={() => setIsMenuOpen(false)}
            >
                <View style={styles.drawerOverlay}>
                    <View style={[styles.drawer, { width: Math.min(width * 0.8, 300) }]}>

                        <ScrollView showsVerticalScrollIndicator={false}>

                            <View style={styles.drawerHeader}>
                                <Text style={styles.drawerTitle}>ShoeEase</Text>
                                <Text style={styles.drawerSubtitle}>Welcome back!</Text>
                            </View>

                            {menuItems.map((item) => (
                                <Pressable
                                    key={item.id}
                                    style={styles.menuItem}
                                    onPress={() => {
                                        console.log(item.title);
                                        setIsMenuOpen(false);
                                    }}
                                >
                                    <Ionicons name={item.icon as any} size={22} color="#333" />
                                    <Text style={styles.menuText}>{item.title}</Text>
                                </Pressable>
                            ))}

                        </ScrollView>

                    </View>

                    <Pressable
                        style={styles.drawerBackground}
                        onPress={() => setIsMenuOpen(false)}
                    />


                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: '#FFFFFF',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    card: {
        backgroundColor: '#FCE8EE',
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
        padding: 10,
    },
    cardText: {
        fontSize: 16,
        fontWeight: '600',
    },
    price: {
        marginTop: 6,
        fontWeight: 'bold'
    },
    shoeImage: {
        width: '100%',
        height: '65%'
    },
    pagination: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 20,
        gap: 8,
    },

    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#CCCCCC',
    },

    activeDot: {
        width: 20,
        backgroundColor: '#E83260',
    },
    accordionContainer: {
        marginTop: 30,
        gap: 12,
        marginBottom: 80
    },

    accordionItem: {
        borderWidth: 1,
        borderColor: '#DDDDDD',
        borderRadius: 12,
        overflow: 'hidden',
    },

    accordionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#FCE8EE',
    },

    accordionTitle: {
        fontSize: 16,
        fontWeight: '600',
    },

    accordionDescription: {
        padding: 16,
        fontSize: 14,
        color: '#555555',
    },
    fab: {
        position: 'absolute',
        bottom: 65,
        right: 20,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#E83260',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 6,
        zIndex: 10,
    },

    fabText: {
        color: '#FFFFFF',
        fontSize: 32,
        fontWeight: 'bold',
    },
    drawerOverlay: {
        flex: 1,
        flexDirection: 'row',
    },

    drawerBackground: {
        flex: 1,

    },

    drawer: {
        height: '100%',
        backgroundColor: '#FFFFFF',
        padding: 20,
        elevation: 10,
    },

    drawerHeader: {
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#EEEEEE',
        marginBottom: 10,
    },

    drawerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#E83260',
    },

    drawerSubtitle: {
        marginTop: 6,
        color: '#777777',
    },

    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        gap: 15,
    },

    menuText: {
        fontSize: 16,
        color: '#333333',
    },
});
