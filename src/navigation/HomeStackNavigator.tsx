import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { MainTabParamList, HomeStackParamList } from './types';

import HomeScreen from '../screens/HomeScreen';
import ProductDetailsScreen from '../screens/ProductDetailsScreen';

type HomeStackNavigatorProps = BottomTabScreenProps<
  MainTabParamList,
  'HomeStack'
>;

const Stack = createNativeStackNavigator<HomeStackParamList>();

export default function HomeStackNavigator({
  route,
}: HomeStackNavigatorProps) {
  const { userName } = route.params;

  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        initialParams={{ userName }}
      />

      <Stack.Screen
        name="ProductDetails"
        component={ProductDetailsScreen}
      />
    </Stack.Navigator>
  );
}