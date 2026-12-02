import { FlatList, Text, View, StyleSheet } from 'react-native';

const shoes = [
  { id: '1', name: 'Nike Air Max', price: 5999 },
  { id: '2', name: 'Adidas Ultraboost', price: 7999 },
  { id: '3', name: 'Puma RS-X', price: 4999 },
  { id: '4', name: 'Reebok Classic', price: 3999 },
  { id: '5', name: 'New Balance 574', price: 6999 },
  { id: '6', name: 'Huwa',price:7999},
];

export default function FlatListScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Featured Shoes</Text>

      <FlatList
        data={shoes}  // used to tells flatlist which array contains the Products
        keyExtractor={(item) => item.id}  // Provides a unique key for every product so React can identify items efficiently when the list changes.
            renderItem={({item}) => (
            <View style={styles.productCard}>
                <Text style={styles.productName}>{item.name}</Text>
                <Text>₹{item.price}</Text>
            </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 40,
  },
  heading: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  productCard: {
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 8,
  },
  productName: {
    fontSize: 18,
    fontWeight: '600',
  },
});