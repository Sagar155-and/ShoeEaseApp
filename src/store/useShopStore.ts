import { create } from 'zustand';
import {
  Product,
  UserProfile,
  Order,
  DeliveryAddress,
  UpiMethod,
  SavedCard,
  DefaultPaymentSelection,
} from '../navigation/types';
import { CartItemEntity } from '../features/cart/domain/entities/cart.entity';
import { initialProducts } from '../data/products';
import {
  initialAddresses,
  initialDefaultPayment,
  initialOrders,
  initialSavedCards,
  initialUpiMethods,
} from '../data/mockAccountData';

export type PlaceOrderInput = {
  items: CartItemEntity[];
  subtotal: number;
  deliveryFee: number;
  tax: number;
  discount: number;
  total: number;
  paymentMethodLabel?: string;
  paymentStatus?: 'Paid' | 'COD';
};

export type ShopState = {
  // State (Cart & Wishlist now live in Clean Architecture + TanStack Query APIs)
  user: UserProfile;
  products: Product[];
  orders: Order[];
  addresses: DeliveryAddress[];
  upiMethods: UpiMethod[];
  savedCards: SavedCard[];
  defaultPayment: DefaultPaymentSelection;

  // Actions
  setUser: (profile: UserProfile) => void;
  logout: () => void;

  // Orders Actions (mocked until backend API integration)
  placeOrder: (input: PlaceOrderInput) => Order;
  cancelOrder: (orderId: string) => void;

  // Delivery Address Actions
  addAddress: (address: Omit<DeliveryAddress, 'id'>) => void;
  updateAddress: (id: string, address: Omit<DeliveryAddress, 'id'>) => void;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;

  // Payment & UPI Actions
  addUpiMethod: (upi: Omit<UpiMethod, 'id'>) => void;
  deleteUpiMethod: (id: string) => void;
  setDefaultUpi: (id: string) => void;
  addSavedCard: (card: Omit<SavedCard, 'id'>) => void;
  deleteSavedCard: (id: string) => void;
  setDefaultCard: (id: string) => void;
  setDefaultPayment: (selection: DefaultPaymentSelection) => void;
};

const defaultUser: UserProfile = {
  fullName: 'Alien',
  email: 'alien@shoeease.com',
  phone: '9876543210',
  countryCode: '+91',
  gender: 'Male',
  dateOfBirth: '15/08/2002',
};

const formatAddressSummary = (addr?: DeliveryAddress): string => {
  if (!addr) return 'Default Bengaluru Address';
  return `${addr.label} • ${addr.houseNo}, ${addr.street}, ${addr.city} - ${addr.pincode}`;
};

export const useShopStore = create<ShopState>((set, get) => ({
  user: defaultUser,
  products: initialProducts,
  orders: initialOrders,
  addresses: initialAddresses,
  upiMethods: initialUpiMethods,
  savedCards: initialSavedCards,
  defaultPayment: initialDefaultPayment,

  setUser: (profile: UserProfile) => set({ user: profile }),

  logout: () => {
    set({ user: defaultUser });
  },

  placeOrder: (input: PlaceOrderInput) => {
    const { addresses, defaultPayment, orders } = get();
    const selectedAddr = addresses.find((a) => a.isDefault) ?? addresses[0];
    const now = new Date();
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const timestampLabel = now.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });

    const paymentMethodLabel = input.paymentMethodLabel ?? defaultPayment.label;
    const paymentStatus =
      input.paymentStatus ?? (defaultPayment.type === 'COD' ? 'COD' : 'Paid');

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: `SE-2026-${randomNum}`,
      placedAt: timestampLabel,
      estimatedDelivery: 'Expected in 2-3 Business Days',
      status: 'Processing',
      paymentMethodLabel,
      paymentStatus,
      shippingAddressSummary: formatAddressSummary(selectedAddr),
      trackingId: `SE${randomNum}8910IN`,
      courier: 'BlueDart Express',
      items: input.items.map((item) => ({
        productId: item.product.id,
        name: item.product.name,
        brand: item.product.brand,
        image: item.product.image,
        size: item.size,
        quantity: item.quantity,
        price: item.product.price,
      })),
      subtotal: input.subtotal,
      deliveryFee: input.deliveryFee,
      tax: input.tax,
      discount: input.discount,
      total: input.total,
      steps: [
        {
          title: 'Order Placed',
          subtitle: `Confirmed via ${paymentMethodLabel}`,
          timestamp: timestampLabel,
          completed: true,
          active: true,
        },
        {
          title: 'Packed at Warehouse',
          subtitle: 'Preparing your shoes for dispatch',
          timestamp: 'Pending',
          completed: false,
        },
        {
          title: 'Shipped & In Transit',
          subtitle: 'Awaiting courier pickup',
          timestamp: 'Pending',
          completed: false,
        },
        {
          title: 'Out for Delivery',
          subtitle: 'Local delivery partner assignment pending',
          timestamp: 'Pending',
          completed: false,
        },
        {
          title: 'Delivered',
          subtitle: 'Expected in 2-3 Business Days',
          timestamp: 'Pending',
          completed: false,
        },
      ],
    };

    set({ orders: [newOrder, ...orders] });
    return newOrder;
  },

  cancelOrder: (orderId: string) => {
    const cancelTime = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });

    set({
      orders: get().orders.map((order) => {
        if (order.id !== orderId) return order;
        const firstStep = order.steps[0];
        return {
          ...order,
          status: 'Cancelled',
          estimatedDelivery: `Cancelled on ${cancelTime}`,
          paymentStatus: order.paymentStatus === 'Paid' ? 'Refunded' : order.paymentStatus,
          steps: [
            { ...firstStep, active: false },
            {
              title: 'Order Cancelled',
              subtitle:
                order.paymentStatus === 'Paid'
                  ? 'Cancelled by customer • Refund initiated (3-5 days)'
                  : 'Cancelled by customer prior to delivery',
              timestamp: cancelTime,
              completed: true,
              active: true,
            },
          ],
        };
      }),
    });
  },

  addAddress: (address) => {
    const id = `addr-${Date.now()}`;
    const existing = get().addresses;
    const shouldBeDefault = address.isDefault || existing.length === 0;

    const updated = existing.map((a) =>
      shouldBeDefault ? { ...a, isDefault: false } : a
    );
    set({
      addresses: [{ ...address, id, isDefault: shouldBeDefault }, ...updated],
    });
  },

  updateAddress: (id, address) => {
    const current = get().addresses;
    const updated = current.map((a) => {
      if (a.id === id) {
        return { ...address, id };
      }
      return address.isDefault ? { ...a, isDefault: false } : a;
    });

    if (!updated.some((a) => a.isDefault) && updated.length > 0) {
      updated[0] = { ...updated[0], isDefault: true };
    }
    set({ addresses: updated });
  },

  deleteAddress: (id) => {
    const filtered = get().addresses.filter((a) => a.id !== id);
    if (filtered.length > 0 && !filtered.some((a) => a.isDefault)) {
      filtered[0] = { ...filtered[0], isDefault: true };
    }
    set({ addresses: filtered });
  },

  setDefaultAddress: (id) => {
    set({
      addresses: get().addresses.map((a) => ({
        ...a,
        isDefault: a.id === id,
      })),
    });
  },

  addUpiMethod: (upi) => {
    const id = `upi-${Date.now()}`;
    const shouldBeDefault = upi.isDefault;
    const updatedUpi = get().upiMethods.map((u) =>
      shouldBeDefault ? { ...u, isDefault: false } : u
    );
    const updatedCards = shouldBeDefault
      ? get().savedCards.map((c) => ({ ...c, isDefault: false }))
      : get().savedCards;

    set({
      upiMethods: [{ ...upi, id }, ...updatedUpi],
      savedCards: updatedCards,
      ...(shouldBeDefault
        ? {
            defaultPayment: {
              type: 'UPI',
              methodId: id,
              label: `${upi.provider} • ${upi.upiId}`,
            },
          }
        : {}),
    });
  },

  deleteUpiMethod: (id) => {
    const remaining = get().upiMethods.filter((u) => u.id !== id);
    const currentDefault = get().defaultPayment;
    let nextDefault = currentDefault;

    if (currentDefault.type === 'UPI' && currentDefault.methodId === id) {
      if (remaining.length > 0) {
        remaining[0] = { ...remaining[0], isDefault: true };
        nextDefault = {
          type: 'UPI',
          methodId: remaining[0].id,
          label: `${remaining[0].provider} • ${remaining[0].upiId}`,
        };
      } else {
        nextDefault = { type: 'COD', label: 'Cash on Delivery' };
      }
    }

    set({ upiMethods: remaining, defaultPayment: nextDefault });
  },

  setDefaultUpi: (id) => {
    const target = get().upiMethods.find((u) => u.id === id);
    if (!target) return;

    set({
      upiMethods: get().upiMethods.map((u) => ({
        ...u,
        isDefault: u.id === id,
      })),
      savedCards: get().savedCards.map((c) => ({ ...c, isDefault: false })),
      defaultPayment: {
        type: 'UPI',
        methodId: id,
        label: `${target.provider} • ${target.upiId}`,
      },
    });
  },

  addSavedCard: (card) => {
    const id = `card-${Date.now()}`;
    const shouldBeDefault = card.isDefault;
    const updatedCards = get().savedCards.map((c) =>
      shouldBeDefault ? { ...c, isDefault: false } : c
    );
    const updatedUpi = shouldBeDefault
      ? get().upiMethods.map((u) => ({ ...u, isDefault: false }))
      : get().upiMethods;

    set({
      savedCards: [{ ...card, id }, ...updatedCards],
      upiMethods: updatedUpi,
      ...(shouldBeDefault
        ? {
            defaultPayment: {
              type: 'CARD',
              methodId: id,
              label: `${card.brand} •••• ${card.last4}`,
            },
          }
        : {}),
    });
  },

  deleteSavedCard: (id) => {
    const remaining = get().savedCards.filter((c) => c.id !== id);
    const currentDefault = get().defaultPayment;
    let nextDefault = currentDefault;

    if (currentDefault.type === 'CARD' && currentDefault.methodId === id) {
      const firstUpi = get().upiMethods[0];
      if (firstUpi) {
        nextDefault = {
          type: 'UPI',
          methodId: firstUpi.id,
          label: `${firstUpi.provider} • ${firstUpi.upiId}`,
        };
      } else {
        nextDefault = { type: 'COD', label: 'Cash on Delivery' };
      }
    }

    set({ savedCards: remaining, defaultPayment: nextDefault });
  },

  setDefaultCard: (id) => {
    const target = get().savedCards.find((c) => c.id === id);
    if (!target) return;

    set({
      savedCards: get().savedCards.map((c) => ({
        ...c,
        isDefault: c.id === id,
      })),
      upiMethods: get().upiMethods.map((u) => ({ ...u, isDefault: false })),
      defaultPayment: {
        type: 'CARD',
        methodId: id,
        label: `${target.brand} •••• ${target.last4}`,
      },
    });
  },

  setDefaultPayment: (selection) => {
    set({
      upiMethods: get().upiMethods.map((u) => ({
        ...u,
        isDefault: selection.type === 'UPI' && selection.methodId === u.id,
      })),
      savedCards: get().savedCards.map((c) => ({
        ...c,
        isDefault: selection.type === 'CARD' && selection.methodId === c.id,
      })),
      defaultPayment: selection,
    });
  },
}));

export const useShop = useShopStore;
