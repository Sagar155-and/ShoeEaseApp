import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SignUpScreen from '../features/auth/presentation/screens/SignUpScreen';
import LoginScreen from '../features/auth/presentation/screens/LoginScreen';
import MainTabNavigator from './MainTabNavigator';
import ProductDetailsScreen from '../features/products/presentation/screens/ProductDetailsScreen';
import OrderHistoryScreen from '../features/orders/presentation/screens/OrderHistoryScreen';
import OrderTrackingScreen from '../features/orders/presentation/screens/OrderTrackingScreen';
import DeliveryAddressesScreen from '../features/addresses/presentation/screens/DeliveryAddressesScreen';
import PaymentMethodsScreen from '../features/payments/presentation/screens/PaymentMethodsScreen';
import type { RootStackParamList } from './types';
import CounterScreen from '../practice/CounterScreen';
import SummaryScreen from '../practice/SummaryScreen';
import PaymentSelectionScreen from '../features/payments/presentation/screens/PaymentSelectionScreen';
import PaymentProcessingScreen from '../features/payments/presentation/screens/PaymentProcessingScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Login"
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="SignUp" component={SignUpScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Counter" component={CounterScreen} />
      <Stack.Screen name="Summary" component={SummaryScreen} />
      <Stack.Screen name="MainTabs" component={MainTabNavigator} />
      <Stack.Screen name="ProductDetails" component={ProductDetailsScreen} />
      <Stack.Screen name="PaymentSelection"
        component={PaymentSelectionScreen}
        options={{ title: 'Payment Method' }}
      />
      <Stack.Screen
        name="PaymentProcessing"
        component={PaymentProcessingScreen}
      />
      <Stack.Screen name="OrderHistory" component={OrderHistoryScreen} />
      <Stack.Screen name="OrderTracking" component={OrderTrackingScreen} />
      <Stack.Screen name="DeliveryAddresses" component={DeliveryAddressesScreen} />
      <Stack.Screen name="PaymentMethods" component={PaymentMethodsScreen} />
    </Stack.Navigator>
  );
}
