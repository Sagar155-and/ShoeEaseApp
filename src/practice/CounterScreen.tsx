import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useCounterStore } from '../store/CounterStore';
import { useShallow } from 'zustand/react/shallow';

type Props = NativeStackScreenProps<RootStackParamList, 'Counter'>;



export default function CounterScreen({ navigation }: Props) {
        //const { count, setCount } = useCounter();

        // const count = useCounterStore((state)=>state.count);
        // const increase = useCounterStore((state)=> state.increase);
        // const decrease = useCounterStore((state) => state.decrease);

        //const {count , increase , decrease } =  useCounterStore();

        // multiple properties as an object 
        const   {count,increase,decrease} =useCounterStore(
            useShallow((state)=>({
                count:state.count,
                increase:state.increase,
                decrease:state.decrease,
            }))
        )

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Counter</Text>
            <Text style={styles.count}>{count}</Text>
            {/* <Pressable style={styles.button} onPress={() => setCount(count + 1)}>
                <Text>Increase</Text>
            </Pressable>
            <Pressable style={styles.button} onPress={() => setCount(count - 1)}>
                <Text>Decrease</Text>
            </Pressable> */}

            <Pressable style={styles.button} onPress={increase}>
                <Text>Increase</Text>
            </Pressable>

            <Pressable style={styles.button} onPress={decrease}>
                <Text>Decrease</Text>
            </Pressable>

            <Pressable
                style={styles.button}
                onPress={() => navigation.navigate('Summary')}
            >
                <Text>Go to Summary</Text>
            </Pressable>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 20
    },
    title: {
        fontSize: 26,
        fontWeight: 'bold',
    },
    count: {
        fontSize: 48,
        fontWeight: 'bold',
    },
    button: {
        backgroundColor: '#E93260',
        padding: 15,
        borderRadius: 10,
        width: 180,
        alignItems: 'center',
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold'
    }
})