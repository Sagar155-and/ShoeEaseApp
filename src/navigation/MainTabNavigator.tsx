import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import HomeStackNavigator from './HomeStackNavigator';
import CategoryTabsScreen from '../features/products/presentation/screens/CategoryTabScreen';
import WishlistScreen from '../features/wishlist/presentation/screens/WishListScreen';
import CartScreen from '../features/cart/presentation/screens/CartScreen';
import ProfileScreen from '../features/profile/presentation/screens/ProfileScreen';
import type { MainTabParamList, RootStackParamList } from './types';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShopStore } from '../store/useShopStore';
import { useCartQuery } from '../features/cart/presentation/hooks/useCartQuery';
import { useWishlistQuery } from '../features/wishlist/presentation/hooks/useWishlistQuery';

type MainTabNavigatorProps = NativeStackScreenProps<
  RootStackParamList,
  'MainTabs'
>;

const Tab = createBottomTabNavigator<MainTabParamList>();

export default function MainTabNavigator({ route }: MainTabNavigatorProps) {
  const user = useShopStore((s) => s.user);
  const { data: cart } = useCartQuery();
  const { data: wishlist = [] } = useWishlistQuery();
  const cartCount = cart?.summary.itemCount ?? 0;
  
  const userName = route?.params?.userName || user?.fullName || 'Sagar';
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#2563EB',
        tabBarInactiveTintColor: '#64748B',
        tabBarStyle: {
          height: 56 + insets.bottom,
          paddingBottom: insets.bottom + 4,
          paddingTop: 6,
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#E2E8F0',
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
   
      <Tab.Screen
        name="HomeStack"
        component={HomeStackNavigator}
        initialParams={{ userName }}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            e.preventDefault();
            navigation.navigate('HomeStack', { screen: 'Home' });
          },
        })}
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'home' : 'home-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Explore"
        component={CategoryTabsScreen}
        options={{
          title: 'Explore',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'grid' : 'grid-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Wishlist"
        component={WishlistScreen}
        options={{
          title: 'Wishlist',
          tabBarBadge: wishlist.length > 0 ? wishlist.length : undefined,
          tabBarBadgeStyle: {
            backgroundColor: '#EF4444',
            fontSize: 10,
          },
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'heart' : 'heart-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Cart"
        component={CartScreen}
        options={{
          title: 'Cart',
          tabBarBadge: cartCount > 0 ? cartCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: '#2563EB',
            fontSize: 10,
          },
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'cart' : 'cart-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'person' : 'person-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}