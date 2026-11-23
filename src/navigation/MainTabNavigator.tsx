import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import HomeStackNavigator from './HomeStackNavigator';
import CartScreen from '../screens/CartScreen';
import ProfileScreen from '../screens/ProfileScreen';
import WishlistScreen from '../screens/WishListScreen';

import type { MainTabParamList, RootStackParamList } from './types';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

type MainTabNavigatorProps = NativeStackScreenProps<
  RootStackParamList,
  'MainTabs'
>;

const Tab = createBottomTabNavigator<MainTabParamList>();

export default function MainTabNavigator({
  route,
}: MainTabNavigatorProps) {
  const { userName } = route.params;

  return (
    <Tab.Navigator>
      <Tab.Screen
        name="HomeStack"
        component={HomeStackNavigator}
        initialParams={{ userName }}
        options={{ title: 'Home', headerShown:false }}
      />

      <Tab.Screen name="Wishlist" component={WishlistScreen} />
      <Tab.Screen name="Cart" component={CartScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}