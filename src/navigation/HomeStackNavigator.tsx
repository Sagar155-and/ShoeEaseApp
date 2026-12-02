import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { MainTabParamList, HomeStackParamList } from './types';
import { useShopStore } from '../store/useShopStore';

import HomeScreen from '../features/products/presentation/screens/HomeScreen';
import ProductDetailsScreen from '../features/products/presentation/screens/ProductDetailsScreen';

type HomeStackNavigatorProps = BottomTabScreenProps<
  MainTabParamList,
  'HomeStack'
>;

const Stack = createNativeStackNavigator<HomeStackParamList>();

export default function HomeStackNavigator({
  route,
}: HomeStackNavigatorProps) {
  const { user } = useShopStore();
  const userName = route?.params?.userName || user?.fullName || 'Sagar';

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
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
