// import { useReducer } from 'react';
// import { View, Pressable,Text } from 'react-native';

// function reducer(state, action) {

//     switch (action.type) {

//         case 'INCREMENT':
//             return state + 1;

//         case 'DECREMENT':
//             return state - 1;

//         default:
//             return state;
//     }
// }

// export default function QuantityScreen() {

//     const [quantity, dispatch] = useReducer(reducer, 1);

//    return (
//     <View style={styles.container}>

//         <Text style={styles.quantity}>
//             Quantity: {quantity}
//         </Text>

//         <Pressable
//             onPress={() => dispatch({ type: 'INCREMENT' })}
//         >
//             <Text>Increase +</Text>
//         </Pressable>

//         <Pressable
//             onPress={() => dispatch({ type: 'DECREMENT' })}
//         >
//             <Text>Decrease -</Text>
//         </Pressable>

//     </View>
// );
// }