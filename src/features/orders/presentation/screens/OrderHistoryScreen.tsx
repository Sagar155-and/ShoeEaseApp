import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Image,
  Alert,
  Platform,
  ToastAndroid,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Order, OrderStatus, RootStackParamList } from '../../../../navigation/types';
import { useShopStore } from '../../../../store/useShopStore';
import { useTheme } from '../../../../theme/useTheme';
import { useCartViewModel } from '../../../../features/cart/presentation/viewmodels/useCartViewModel';
import { useOrdersQuery } from '../../../../features/orders/presentation/hooks/useOrdersQuery';

type Props = NativeStackScreenProps<RootStackParamList, 'OrderHistory'>;

type FilterTab = 'All' | 'Active' | 'Delivered' | 'Cancelled';

const FILTER_TABS: FilterTab[] = ['All', 'Active', 'Delivered', 'Cancelled'];

const isOrderActive = (status: OrderStatus) =>
  status === 'Processing' || status === 'Shipped' || status === 'Out for Delivery';

const getStatusStyle = (status: OrderStatus) => {
  switch (status) {
    case 'Processing':
      return { bg: '#FEF3C7', text: '#B45309', icon: 'time-outline' as const };
    case 'Shipped':
      return { bg: '#E0E7FF', text: '#4338CA', icon: 'cube-outline' as const };
    case 'Out for Delivery':
      return { bg: '#DBEAFE', text: '#1D4ED8', icon: 'bicycle-outline' as const };
    case 'Delivered':
      return { bg: '#D1FAE5', text: '#047857', icon: 'checkmark-circle-outline' as const };
    case 'Cancelled':
      return { bg: '#FEE2E2', text: '#B91C1C', icon: 'close-circle-outline' as const };
  }
};

export default function OrderHistoryScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const localOrders = useShopStore((s) => s.orders);
  const { data: remoteOrders } = useOrdersQuery();
  const orders = remoteOrders && remoteOrders.length > 0 ? remoteOrders : localOrders;
  const { addToCart } = useCartViewModel();

  const [selectedTab, setSelectedTab] = useState<FilterTab>('All');

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (selectedTab === 'All') return true;
      if (selectedTab === 'Active') return isOrderActive(order.status);
      if (selectedTab === 'Delivered') return order.status === 'Delivered';
      return order.status === 'Cancelled';
    });
  }, [orders, selectedTab]);

  const tabCounts = useMemo(
    () => ({
      All: orders.length,
      Active: orders.filter((o) => isOrderActive(o.status)).length,
      Delivered: orders.filter((o) => o.status === 'Delivered').length,
      Cancelled: orders.filter((o) => o.status === 'Cancelled').length,
    }),
    [orders]
  );

  const handleReorder = async (order: Order) => {
    try {
      await Promise.all(
        order.items.map((item) =>
          addToCart(item.productId, item.size, item.quantity)
        )
      );

      if (Platform.OS === 'android') {
        ToastAndroid.show('Items added back to your cart!', ToastAndroid.SHORT);
      } else {
        Alert.alert('Added to Cart', 'Order items have been added to your shopping cart.');
      }
    } catch {
      Alert.alert('Error', 'Could not add items to cart. Please try again.');
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <View
        style={[
          styles.header,
          { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border },
        ]}
      >
        <Pressable style={styles.backBtn} onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={theme.colors.text} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
            Order History & Tracking
          </Text>
          <Text style={[styles.headerSub, { color: theme.colors.secondaryText }]}>
            {orders.length} total orders
          </Text>
        </View>
       
      </View>

      
      <View style={[
          styles.tabsBar,
          { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border },
        ]}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsScroll}
        >
          {FILTER_TABS.map((tab) => {
            const active = selectedTab === tab;
            return (
              <Pressable
                key={tab}
                style={[
                  styles.tabChip,
                  {
                    backgroundColor: active ? theme.colors.primary : theme.colors.background,
                    borderColor: active ? theme.colors.primary : theme.colors.border,
                  },
                ]}
                onPress={() => setSelectedTab(tab)}
              >
                <Text
                  style={[
                    styles.tabChipText,
                    { color: active ? '#FFFFFF' : theme.colors.secondaryText },
                  ]}
                >
                  {tab} ({tabCounts[tab]})
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {filteredOrders.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={[styles.emptyIconCircle, { backgroundColor: theme.colors.surface }]}>
              <Ionicons name="receipt-outline" size={44} color={theme.colors.placeholder} />
            </View>
            <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>
              No {selectedTab !== 'All' ? selectedTab : ''} Orders
            </Text>
            <Text style={[styles.emptySub, { color: theme.colors.secondaryText }]}>
              Orders matching this filter will appear here once placed.
            </Text>
          </View>
        ) : (
          filteredOrders.map((order) => {
            const statusStyle = getStatusStyle(order.status);
            const firstItem = order.items[0];
            const extraCount = order.items.length - 1;
            const active = isOrderActive(order.status);

            return (
              <Pressable
                key={order.id}
                style={[
                  styles.orderCard,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                  },
                ]}
                onPress={() => navigation.navigate('OrderTracking', { orderId: order.id })}
              >
              
                <View style={styles.cardTopRow}>
                  <View>
                    <Text style={[styles.orderNum, { color: theme.colors.text }]}>
                      #{order.orderNumber}
                    </Text>
                    <Text style={[styles.placedDate, { color: theme.colors.secondaryText }]}>
                      Placed {order.placedAt}
                    </Text>
                  </View>

                  <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
                    <Ionicons name={statusStyle.icon} size={14} color={statusStyle.text} />
                    <Text style={[styles.statusText, { color: statusStyle.text }]}>
                      {order.status}
                    </Text>
                  </View>
                </View>

                <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />

                {firstItem && (
                  <View style={styles.productRow}>
                    <Image
                      source={{ uri: firstItem.image }}
                      style={styles.thumb}
                      resizeMode="cover"
                    />
                    <View style={styles.productInfo}>
                      <Text
                        style={[styles.productBrand, { color: theme.colors.secondaryText }]}
                      >
                        {firstItem.brand}
                      </Text>
                      <Text
                        style={[styles.productName, { color: theme.colors.text }]}
                        numberOfLines={1}
                      >
                        {firstItem.name}
                      </Text>
                      <Text
                        style={[styles.productMeta, { color: theme.colors.secondaryText }]}
                      >
                        UK {firstItem.size} • Qty {firstItem.quantity}
                        {extraCount > 0 ? `  •  +${extraCount} more item` : ''}
                      </Text>
                    </View>
                    <Text style={[styles.totalText, { color: theme.colors.primary }]}>
                      ₹{order.total.toLocaleString()}
                    </Text>
                  </View>
                )}

                <View
                  style={[
                    styles.etaStrip,
                    { backgroundColor: theme.colors.background },
                  ]}
                >
                  <Ionicons
                    name={active ? 'navigate-outline' : 'information-circle-outline'}
                    size={15}
                    color={active ? theme.colors.primary : theme.colors.secondaryText}
                  />
                  <Text
                    style={[
                      styles.etaText,
                      { color: active ? theme.colors.text : theme.colors.secondaryText },
                    ]}
                    numberOfLines={1}
                  >
                    {order.estimatedDelivery} • {order.paymentMethodLabel}
                  </Text>
                </View>

              
                <View style={styles.actionsRow}>
                  <Pressable
                    style={[
                      styles.primaryActionBtn,
                      {
                        backgroundColor: active ? theme.colors.primary : 'transparent',
                        borderColor: theme.colors.primary,
                        borderWidth: active ? 0 : 1,
                      },
                    ]}
                    onPress={() =>
                      navigation.navigate('OrderTracking', { orderId: order.id })
                    }
                  >
                    <Ionicons
                      name={active ? 'location-outline' : 'document-text-outline'}
                      size={16}
                      color={active ? '#FFFFFF' : theme.colors.primary}
                    />
                    <Text
                      style={[
                        styles.primaryActionText,
                        { color: active ? '#FFFFFF' : theme.colors.primary },
                      ]}
                    >
                      {active ? 'Track Live Order' : 'View Details'}
                    </Text>
                  </Pressable>

                  <Pressable
                    style={[
                      styles.secondaryActionBtn,
                      { borderColor: theme.colors.border },
                    ]}
                    onPress={() => handleReorder(order)}
                  >
                    <Ionicons name="refresh-outline" size={16} color={theme.colors.text} />
                    <Text style={[styles.secondaryActionText, { color: theme.colors.text }]}>
                      Reorder
                    </Text>
                  </Pressable>
                </View>
              </Pressable>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: { flex: 1 },
  headerTitle: { fontSize: 18, fontWeight: '700' },
  headerSub: { fontSize: 12, marginTop: 2 },
  mockPill: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  mockPillText: { fontSize: 10, fontWeight: '700', color: '#2563EB' },
  tabsBar: { borderBottomWidth: 1 },
  tabsScroll: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  tabChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  tabChipText: { fontSize: 13, fontWeight: '600' },
  scrollContent: { padding: 16, paddingBottom: 32, gap: 14 },
  orderCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  orderNum: { fontSize: 15, fontWeight: '700' },
  placedDate: { fontSize: 12, marginTop: 2 },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  statusText: { fontSize: 12, fontWeight: '700' },
  divider: { height: 1 },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
  },
  productInfo: { flex: 1, gap: 2 },
  productBrand: { fontSize: 11, fontWeight: '600', textTransform: 'uppercase' },
  productName: { fontSize: 15, fontWeight: '700' },
  productMeta: { fontSize: 12 },
  totalText: { fontSize: 16, fontWeight: '800' },
  etaStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
  },
  etaText: { fontSize: 12, fontWeight: '500', flex: 1 },
  actionsRow: { flexDirection: 'row', gap: 10 },
  primaryActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
  },
  primaryActionText: { fontSize: 13, fontWeight: '700' },
  secondaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  secondaryActionText: { fontSize: 13, fontWeight: '600' },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 64,
    paddingHorizontal: 24,
  },
  emptyIconCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  emptyTitle: { fontSize: 18, fontWeight: '700', marginBottom: 6 },
  emptySub: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
});
