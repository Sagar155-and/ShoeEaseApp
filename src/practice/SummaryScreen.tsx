import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useCounterStore } from '../store/CounterStore';

export default function SummaryScreen() {
//   const { count } = useCounter();

    const count = useCounterStore((state)=>state.count);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Summary Screen</Text>
      <Text style={styles.count}>Current Count: {count}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
  },
  count: {
    fontSize: 22,
    marginTop: 20,
  },
});