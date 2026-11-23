
import { View, Text, Image, Pressable, StyleSheet } from 'react-native';

type ResponsiveProductCardProps = {
  name: string;
  price: number;
  imageUrl: string;
};

export default function ResponsiveProductCard({
  name,
  price,
  imageUrl,
}: ResponsiveProductCardProps) {
  return (
    <View style={styles.card}>
      <Image
        source={{ uri: imageUrl }}
        style={styles.image}
        resizeMode="contain"
      />

      <Text style={styles.name}>{name}</Text>
      <Text style={styles.price}>₹{price}</Text>

      <Pressable style={styles.button}>
        <Text style={styles.buttonText}>Add to Cart</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: 400,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignSelf: 'center',
    marginBottom:60
  },
  image: {
    width: '100%',
    aspectRatio: 16 / 9,
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 12,
  },
  price: {
    fontSize: 16,
    marginTop: 6,
  },
  button: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#222222',
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
