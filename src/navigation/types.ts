import type { NavigatorScreenParams } from '@react-navigation/native';

export type RootStackParamList = {
  SignUp: undefined;
  Login: undefined;
  Counter: undefined;
  Summary: undefined;
  MainTabs: {
    userName?: string;
  } | undefined;
  ProductDetails: {
    productId: string;
    productName: string;
    price?: number;
    image?: string;
    brand?: string;
    category?: string;
    description?: string;
  };
  OrderHistory: undefined;
  OrderTracking: {
    orderId: string;
  };
  DeliveryAddresses: {
    selectMode?: boolean;
  } | undefined;
  PaymentMethods: {
    selectMode?: boolean;
  } | undefined;
  PaymentSelection: {
    amount: number;
    addressId?: string;
    promoCode?: string;
  };
  PaymentProcessing: {
    paymentMethod: 'PHONEPE' | 'GOOGLE_PAY' | 'PAYTM' | 'UPI' | 'CARD' | 'COD';
    amount: number;
    addressId?: string;
    promoCode?: string;
  };
};

export type MainTabParamList = {
  HomeStack:
    | (NavigatorScreenParams<HomeStackParamList> & { userName?: string })
    | { userName?: string }
    | undefined;
  Explore: undefined;
  Wishlist: undefined;
  Cart: undefined;
  Profile: undefined;
};

export type HomeStackParamList = {
  Home: { userName?: string } | undefined;
  ProductDetails: {
    productId: string;
    productName: string;
    price?: number;
    image?: string;
    brand?: string;
    category?: string;
    description?: string;
  };
};

export type Product = {
  id: string;
  name: string;
  brand: string;
  category: string;
  targetAudience: string;
  price: number;
  originalPrice?: number;
  image: string;
  rating: number;
  reviewsCount: number;
  description: string;
  specifications?: string | Record<string, string>;
  sizes?: number[];
  isPopular?: boolean;
  isNew?: boolean;
};

export type CartItem = {
  product: Product;
  quantity: number;
  size: number;
};

export type UserProfile = {
  fullName: string;
  email: string;
  phone: string;
  countryCode: string;
  gender: string;
  dateOfBirth: string;
};

export type OrderStatus =
  | 'Processing'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export type OrderTrackingStep = {
  title: string;
  subtitle: string;
  timestamp: string;
  completed: boolean;
  active?: boolean;
};

export type OrderItem = {
  productId: string;
  name: string;
  brand: string;
  image: string;
  size: number;
  quantity: number;
  price: number;
};

export type Order = {
  id: string;
  orderNumber: string;
  placedAt: string;
  estimatedDelivery: string;
  status: OrderStatus;
  paymentMethodLabel: string;
  paymentStatus: 'Paid' | 'COD' | 'Refunded';
  shippingAddressSummary: string;
  trackingId: string;
  courier: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  tax: number;
  discount: number;
  total: number;
  steps: OrderTrackingStep[];
};

export type AddressLabel = 'Home' | 'Work' | 'Other';

export type DeliveryAddress = {
  id: string;
  label: AddressLabel;
  fullName: string;
  phone: string;
  houseNo: string;
  street: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
};

export type PaymentType = 'UPI' | 'CARD' | 'COD' | 'NETBANKING';

export type UpiProvider = 'Google Pay' | 'PhonePe' | 'Paytm' | 'BHIM' | 'Other UPI';

export type UpiMethod = {
  id: string;
  provider: UpiProvider;
  upiId: string;
  isVerified: boolean;
  isDefault: boolean;
};

export type CardBrand = 'Visa' | 'Mastercard' | 'RuPay' | 'Amex';

export type SavedCard = {
  id: string;
  brand: CardBrand;
  last4: string;
  holderName: string;
  expiry: string;
  cardColor: string;
  isDefault: boolean;
};

export type DefaultPaymentSelection = {
  type: PaymentType;
  methodId?: string;
  label: string;
};
