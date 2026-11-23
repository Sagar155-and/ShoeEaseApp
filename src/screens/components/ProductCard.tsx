
import { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';

type ProductCardProps = { 
  productName: string;
  price: number;
  brand: string;
  onPress:()=>void
};

// passing individual props 
// export default function ProductCard(props: ProductCardProps){
//   return (
//     <View>
//       <Text>{props.productName}</Text>
//       <Text>{props.brand}</Text>
//       <Text>₹{props.price}</Text>
//     </View>
//   )
// }

// Destructuring 
// export default function ProductCard({
//   productName,
//   brand,
//   price,
// } : ProductCardProps){
//   return(
//     <View>
//       <Text>{productName}</Text>
//       <Text>{brand}</Text>
//       <Text>{price}</Text>
//     </View>
//   )
// }

// passing an object as a prop 
// export type Product ={
//   productName : string;
//   brand :  string;
//   price : number ;
// }

// type ProductCard = {
//   product : Product;
// }

// export default function ProductCard({ product }: ProductCard) {
//   return (
//     <View>
//       <Text>{product.productName}</Text>
//       <Text>{product.brand}</Text>
//       <Text>₹{product.price}</Text>
//     </View>
//   );
// }




export default function ProductCard({
  productName,
  price,
  brand,
  onPress,
}: ProductCardProps) {
  const [isFavourite, setIsFavourite] = useState(false);
  const [isAddtoCart, setIsAddtoCart] = useState(false);

  function handleWishList() {
    setIsFavourite(previous => !previous);
  }

  function handleAddtoCart() {
    setIsAddtoCart(previous => !previous);
    console.log('Added to cart:', productName);
  }

  return (
    <View style={styles.container}>
      {/* Product details are clickable */}
      <Pressable onPress={onPress}>
        <Text style={styles.productName}>{productName}</Text>
        <Text>Brand: {brand}</Text>
        <Text style={styles.price}>₹{price}</Text>
      </Pressable>

      {/* Wishlist has its own action */}
      <Pressable
        style={({ pressed }) => [
          styles.button,
          isFavourite && styles.activeButton,
          pressed && styles.pressedButton,
        ]}
        onPress={handleWishList}
      >
        <Text style={styles.buttonText}>
          {isFavourite ? 'Added to Wishlist' : 'Add to Wishlist'}
        </Text>
      </Pressable>

      {/* Cart has its own action */}
      <Pressable
        style={[
          styles.button,
          styles.cartButton,
          isAddtoCart && styles.activeButton,
        ]}
        onPress={handleAddtoCart}
      >
        <Text style={styles.buttonText}>
          {isAddtoCart ? 'Added to Cart' : 'Add to Cart'}
        </Text>
      </Pressable>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    padding: 10,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 8,
    width: 220,
  },
  productName: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  price: {
    fontSize: 16,
    marginVertical: 6,
  },
  button: {
    backgroundColor: '#2563EB',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  cartButton: {
    backgroundColor: '#16A34A',
  },
  activeButton: {
    backgroundColor: '#64748B',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  pressedButton: {
  opacity: 0.7,
},
});
