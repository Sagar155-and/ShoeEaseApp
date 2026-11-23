import { View, Text, Pressable, StyleSheet, Animated } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useRef, useState } from 'react';

const initialProducts = [
    { id: '1', name: 'Nike Air Max', price: '$120' },
    { id: '2', name: 'Running Shoes', price: '$95' },
    { id: '3', name: 'Sports Sneakers', price: '$110' },
];

type Product = {
    id: string;
    name: string;
    price: string;
};

type Props = {
    product: Product;
    onDismiss: (id: string) => void;
};

function SwipeableProductCard({ product, onDismiss }: Props) {
    const translateX = useRef(new Animated.Value(0)).current;

    const swipeGesture = Gesture.Pan()
        .runOnJS(true)
        .activeOffsetX([-15, 15])
        .onUpdate((event) => {
            translateX.setValue(event.translationX);
        })
        .onEnd((event) => {
            if (Math.abs(event.translationX) > 120) {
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

    return (
        <GestureDetector gesture={swipeGesture}>
            <Animated.View
                style={[
                    styles.productCard,
                    { transform: [{ translateX }] },
                ]}
            >
                <Text style={styles.productName}>{product.name}</Text>
                <Text>{product.price}</Text>
            </Animated.View>
        </GestureDetector>
    );
}


export default function GestureScreen() {
    const [doubleTapped, setDoubleTapped] = useState(false);
    // const doubleTap = Gesture.Tap()
    //     .numberOfTaps(2)
    //     .onEnd(() => {
    //         console.log('Double tapped!');
    //         setDoubleTapped(previous => !previous);
    //     });
    const handleSwipe = (direction: string) => {
        console.log(`Swiped ${direction}`);
    };

    // const swipeGesture = Gesture.Pan()
    //     .runOnJS(true)
    //     .activeOffsetX([-20, 20])
    //     .failOffsetY([-15, 15])
    //     .onEnd((event) => {

    //         if (event.translationX > 100) {
    //             handleSwipe('Right');
    //         }
    //         else if (event.translationX < -100) {
    //             handleSwipe('Left');
    //         }

    //     });

    const swipeGesture = Gesture.Pan()
        .runOnJS(true)
        .onUpdate((event) => {   // it runs while finger moves 
            translateX.setValue(event.translationX);  // translationX gives horizontal displance moved 
        })                              // setValue updates the card position 
        .onEnd(() => {
            Animated.spring(translateX, { //  Animated.spring() brings the card back to its original position.
                toValue: 0,
                useNativeDriver: true,
            }).start();
        });

    const translateX = useRef(new Animated.Value(0)).current;

    // pinch 

    const [scale, setScale] = useState(1);

    const pinchGesture = Gesture.Pinch()
        .runOnJS(true)
        .onUpdate((event) => {
            setScale(Math.max(1, Math.min(event.scale, 3)));
        });


    const singleTap = Gesture.Tap()
        .onEnd(() => {
            console.log('Product selected');
        });

    const doubleTap = Gesture.Tap()
        .numberOfTaps(2)
        .onEnd(() => {
            console.log('Added to favourites');
        });

    const combinedTap = Gesture.Exclusive(
        doubleTap,
        singleTap
    );


    const [products, setProducts] = useState(initialProducts);

    const handleDismiss = (id: string) => {
        setProducts(previous =>
            previous.filter(product => product.id !== id)
        );
    };

    return (
        <View style={styles.container}>

            <GestureDetector gesture={doubleTap}>
                <Pressable
                    style={[
                        styles.card,
                        doubleTapped && styles.doubleTapCard
                    ]}
                    onPress={() => console.log('Card tapped')}
                    onLongPress={() => console.log('Card long pressed')}
                >
                    <Text style={styles.text}>
                        {doubleTapped ? 'Double Tapped!' : 'Double Tap Me'}
                    </Text>
                </Pressable>
            </GestureDetector>


            {/* <GestureDetector gesture={swipeGesture}>
                <View style={styles.card}>
                    <Text style={styles.text}>Swipe Me</Text>
                </View>
            </GestureDetector> */}
            {/* <GestureDetector gesture={swipeGesture}>
                <Animated.View
                    style={[
                        styles.card,
                        {
                            transform: [{ translateX }],
                        },
                    ]}
                >
                    <Text style={styles.text}>Drag Me</Text>
                </Animated.View>
            </GestureDetector> */}
            <View style={{ width: '90%', marginTop: 20 }}>
                <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 15 }}>
                    My Wishlist
                </Text>

                {products.map(product => (
                    <SwipeableProductCard
                        key={product.id}
                        product={product}
                        onDismiss={handleDismiss}
                    />
                ))}
            </View>

            <GestureDetector gesture={pinchGesture}>
                <Animated.Image
                    source={{
                        uri: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500'
                    }}
                    resizeMode="contain"
                    style={[
                        styles.productImage,
                        {
                            transform: [{ scale }],
                        },
                    ]}
                />
            </GestureDetector>

            <GestureDetector gesture={combinedTap}>
                <View style={styles.card}>
                    <Text>Tap or double tap me</Text>
                </View>
            </GestureDetector>

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    card: {
        padding: 30,
        backgroundColor: '#FCE8EE',
        borderRadius: 15,
        marginBottom: 20
    },
    text: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    doubleTapCard: {
        backgroundColor: '#E83260',
        transform: [{ scale: 1.03 }],
    },
    productImage: {
        width: 300,
        height: 300,
    },
    productCard: {
        backgroundColor: '#FCE8EE',
        padding: 20,
        borderRadius: 15,
        marginBottom: 12,
        gap: 8,
    },

    productName: {
        fontSize: 18,
        fontWeight: 'bold',
    },
});