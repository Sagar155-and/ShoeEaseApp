import React from 'react';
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
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../../navigation/types';
import { useShopStore } from '../../../../store/useShopStore';
import { useTheme } from '../../../../theme/useTheme';
import { useCartViewModel } from '../../../../features/cart/presentation/viewmodels/useCartViewModel';
import {
  useAdvanceOrderStepMutation,
  useCancelOrderMutation,
  useOrderQuery,
} from '../../../../features/orders/presentation/hooks/useOrdersQuery';

type Props = NativeStackScreenProps<RootStackParamList, 'OrderTracking'>;

export default function OrderTrackingScreen({ route, navigation }: Props) {
  const { orderId } = route.params;
  const { theme } = useTheme();
  const localOrders = useShopStore((s) => s.orders);
  const localCancelOrder = useShopStore((s) => s.cancelOrder);
  const { addToCart } = useCartViewModel();

  const {
    data: remoteOrder,
    isLoading,
    isFetching,
    refetch,
  } = useOrderQuery(orderId);
  const cancelOrderMutation = useCancelOrderMutation();
  const advanceStepMutation = useAdvanceOrderStepMutation();

  const localFallbackOrder = localOrders.find((o) => o.id === orderId);
  const order = remoteOrder ?? localFallbackOrder;

  if (isLoading && !order) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
        <View style={styles.notFoundBox}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={[styles.notFoundText, { color: theme.colors.secondaryText, marginTop: 12 }]}>
            Loading order tracking...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!order) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
        <View
          style={[
            styles.header,
            { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border },
          ]}
        >
          <Pressable style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color={theme.colors.text} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
            Order Not Found
          </Text>
        </View>
        <View style={styles.notFoundBox}>
          <Ionicons name="alert-circle-outline" size={48} color={theme.colors.placeholder} />
          <Text style={[styles.notFoundText, { color: theme.colors.secondaryText }]}>
            We could not locate this order.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const isCancellable = order.status === 'Processing' || order.status === 'Shipped';
  const isCancelled = order.status === 'Cancelled';

  const handleCancelOrder = () => {
    Alert.alert(
      'Cancel Order?',
      `Are you sure you want to cancel order #${order.orderNumber}?`,
      [
        { text: 'Keep Order', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              if (remoteOrder) {
                await cancelOrderMutation.mutateAsync(order.id);
              } else {
                localCancelOrder(order.id);
              }
              if (Platform.OS === 'android') {
                ToastAndroid.show('Order cancelled', ToastAndroid.SHORT);
              }
            } catch {
              Alert.alert('Error', 'Could not cancel order. Please try again.');
            }
          },
        },
      ]
    );
  };

  const handleAdvanceStep = async () => {
    try {
      await advanceStepMutation.mutateAsync(order.id);
      if (Platform.OS === 'android') {
        ToastAndroid.show('Tracking step updated', ToastAndroid.SHORT);
      }
    } catch {
      Alert.alert('Error', 'Could not advance tracking step.');
    }
  };

  const handleReorder = async () => {
    try {
      await Promise.all(
        order.items.map((item) =>
          addToCart(item.productId, item.size, item.quantity)
        )
      );

      if (Platform.OS === 'android') {
        ToastAndroid.show('Items added to Cart!', ToastAndroid.SHORT);
      } else {
        Alert.alert('Added to Cart', 'Items from this order were added to your cart.');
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
            Order Tracking
          </Text>
          <Text style={[styles.headerSub, { color: theme.colors.secondaryText }]}>
            #{order.orderNumber}
          </Text>
        </View>
        <Pressable
          style={styles.helpBtn}
          onPress={() =>
            Alert.alert(
              'Order Support',
              `Courier: ${order.courier}\nTracking ID: ${order.trackingId}\nEmail: support@shoeease.com`
            )
          }
        >
          <Ionicons name="help-circle-outline" size={22} color={theme.colors.primary} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={() => {
              refetch();
            }}
          />
        }
      >
       
        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: isCancelled ? '#FEF2F2' : '#EFF6FF',
              borderColor: isCancelled ? '#FECACA' : '#BFDBFE',
            },
          ]}
        >
          <View style={styles.heroTopRow}>
            <View
              style={[
                styles.heroBadge,
                { backgroundColor: isCancelled ? '#DC2626' : '#2563EB' },
              ]}
            >
              <Text style={styles.heroBadgeText}>{order.status.toUpperCase()}</Text>
            </View>
            <Text style={styles.courierText}>{order.courier}</Text>
          </View>

          <Text style={styles.heroEta}>{order.estimatedDelivery}</Text>
          <View style={styles.awbRow}>
            <Ionicons name="barcode-outline" size={16} color="#475569" />
            <Text style={styles.awbText}>Tracking ID: {order.trackingId}</Text>
          </View>
        </View>

        {/* Tracking Timeline */}
        <View
          style={[
            styles.sectionCard,
            { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Shipment Progress
          </Text>

          <View style={styles.timeline}>
            {order.steps.map((step, index) => {
              const isLast = index === order.steps.length - 1;
              const dotBg = step.active
                ? isCancelled
                  ? '#DC2626'
                  : '#2563EB'
                : step.completed
                ? '#10B981'
                : '#E2E8F0';

              return (
                <View key={`${step.title}-${index}`} style={styles.stepRow}>
                  <View style={styles.stepRail}>
                    <View
                      style={[
                        styles.stepDot,
                        {
                          backgroundColor: dotBg,
                          borderColor: step.active ? '#DBEAFE' : 'transparent',
                          borderWidth: step.active ? 4 : 0,
                        },
                      ]}
                    >
                      {step.completed && (
                        <Ionicons
                          name={isCancelled && step.active ? 'close' : 'checkmark'}
                          size={12}
                          color="#FFFFFF"
                        />
                      )}
                    </View>
                    {!isLast && (
                      <View
                        style={[
                          styles.stepLine,
                          {
                            backgroundColor: step.completed ? '#10B981' : '#E2E8F0',
                          },
                        ]}
                      />
                    )}
                  </View>

                  <View style={[styles.stepContent, !isLast && styles.stepSpacing]}>
                    <View style={styles.stepTitleRow}>
                      <Text
                        style={[
                          styles.stepTitle,
                          {
                            color: step.completed
                              ? theme.colors.text
                              : theme.colors.placeholder,
                          },
                        ]}
                      >
                        {step.title}
                      </Text>
                      <Text
                        style={[
                          styles.stepTime,
                          { color: theme.colors.secondaryText },
                        ]}
                      >
                        {step.timestamp}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.stepSubtitle,
                        { color: theme.colors.secondaryText },
                      ]}
                    >
                      {step.subtitle}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Ordered Items */}
        <View
          style={[
            styles.sectionCard,
            { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Items ({order.items.length})
          </Text>

          {order.items.map((item, idx) => (
            <View
              key={`${item.productId}-${item.size}-${idx}`}
              style={[
                styles.itemRow,
                idx > 0 && { borderTopWidth: 1, borderTopColor: theme.colors.border, paddingTop: 12 },
              ]}
            >
              <Image source={{ uri: item.image }} style={styles.itemImage} />
              <View style={styles.itemDetails}>
                <Text style={[styles.itemBrand, { color: theme.colors.secondaryText }]}>
                  {item.brand}
                </Text>
                <Text style={[styles.itemName, { color: theme.colors.text }]}>
                  {item.name}
                </Text>
                <Text style={[styles.itemMeta, { color: theme.colors.secondaryText }]}>
                  Size: UK {item.size}  •  Qty: {item.quantity}
                </Text>
              </View>
              <Text style={[styles.itemPrice, { color: theme.colors.text }]}>
                ₹{(item.price * item.quantity).toLocaleString()}
              </Text>
            </View>
          ))}
        </View>

        {/* Shipping Address */}
        <View
          style={[
            styles.sectionCard,
            { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Delivery Address
          </Text>
          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={20} color={theme.colors.primary} />
            <Text style={[styles.infoText, { color: theme.colors.secondaryText }]}>
              {order.shippingAddressSummary}
            </Text>
          </View>
        </View>

        {/* Payment Summary */}
        <View
          style={[
            styles.sectionCard,
            { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
          ]}
        >
          <View style={styles.paymentHeaderRow}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              Payment Summary
            </Text>
            <View style={styles.paidBadge}>
              <Text style={styles.paidBadgeText}>{order.paymentStatus}</Text>
            </View>
          </View>

          <Text style={[styles.paymentMethodSub, { color: theme.colors.secondaryText }]}>
            Paid via {order.paymentMethodLabel}
          </Text>

          <View style={styles.billRow}>
            <Text style={[styles.billLabel, { color: theme.colors.secondaryText }]}>
              Subtotal
            </Text>
            <Text style={[styles.billValue, { color: theme.colors.text }]}>
              ₹{order.subtotal.toLocaleString()}
            </Text>
          </View>

          <View style={styles.billRow}>
            <Text style={[styles.billLabel, { color: theme.colors.secondaryText }]}>
              Delivery Fee
            </Text>
            <Text style={[styles.billValue, { color: '#10B981' }]}>
              {order.deliveryFee === 0 ? 'FREE' : `₹${order.deliveryFee}`}
            </Text>
          </View>

          <View style={styles.billRow}>
            <Text style={[styles.billLabel, { color: theme.colors.secondaryText }]}>
              Estimated GST (5%)
            </Text>
            <Text style={[styles.billValue, { color: theme.colors.text }]}>
              ₹{order.tax.toLocaleString()}
            </Text>
          </View>

          {order.discount > 0 && (
            <View style={styles.billRow}>
              <Text style={[styles.billLabel, { color: '#10B981' }]}>Discount</Text>
              <Text style={[styles.billValue, { color: '#10B981' }]}>
                -₹{order.discount.toLocaleString()}
              </Text>
            </View>
          )}

          <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />

          <View style={styles.billRow}>
            <Text style={[styles.totalLabel, { color: theme.colors.text }]}>
              Total Paid
            </Text>
            <Text style={[styles.totalValue, { color: theme.colors.primary }]}>
              ₹{order.total.toLocaleString()}
            </Text>
          </View>
        </View>

        {/* Bottom Actions */}
        <View style={styles.bottomActions}>
          {remoteOrder &&
            order.status !== 'Delivered' &&
            order.status !== 'Cancelled' && (
              <Pressable
                style={[
                  styles.reorderBtn,
                  { backgroundColor: '#0F172A' },
                ]}
                onPress={handleAdvanceStep}
                disabled={advanceStepMutation.isPending}
              >
                <Ionicons name="navigate-outline" size={18} color="#FFFFFF" />
                <Text style={styles.reorderBtnText}>
                  {advanceStepMutation.isPending
                    ? 'Updating...'
                    : 'Advance Tracking Step'}
                </Text>
              </Pressable>
            )}

          <Pressable
            style={[styles.reorderBtn, { backgroundColor: theme.colors.primary }]}
            onPress={handleReorder}
          >
            <Ionicons name="refresh-outline" size={18} color="#FFFFFF" />
            <Text style={styles.reorderBtnText}>Reorder Items</Text>
          </Pressable>

          {isCancellable && (
            <Pressable style={styles.cancelBtn} onPress={handleCancelOrder}>
              <Ionicons name="close-circle-outline" size={18} color="#EF4444" />
              <Text style={styles.cancelBtnText}>Cancel Order</Text>
            </Pressable>
          )}
        </View>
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
  helpBtn: { padding: 6 },
  scrollContent: { padding: 16, paddingBottom: 36, gap: 14 },
  heroCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  heroBadgeText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  courierText: { fontSize: 13, fontWeight: '600', color: '#334155' },
  heroEta: { fontSize: 18, fontWeight: '800', color: '#0F172A', marginTop: 2 },
  awbRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  awbText: { fontSize: 13, color: '#475569', fontWeight: '500' },
  sectionCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700' },
  timeline: { marginTop: 4 },
  stepRow: { flexDirection: 'row', alignItems: 'stretch' },
  stepRail: { width: 28, alignItems: 'center' },
  stepDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepLine: { width: 2, flex: 1, marginVertical: 2 },
  stepContent: { flex: 1, marginLeft: 10 },
  stepSpacing: { paddingBottom: 18 },
  stepTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  stepTitle: { fontSize: 14, fontWeight: '700', flex: 1 },
  stepTime: { fontSize: 11, fontWeight: '500' },
  stepSubtitle: { fontSize: 12, marginTop: 2, lineHeight: 17 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  itemImage: {
    width: 60,
    height: 60,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
  },
  itemDetails: { flex: 1, gap: 2 },
  itemBrand: { fontSize: 11, fontWeight: '600', textTransform: 'uppercase' },
  itemName: { fontSize: 14, fontWeight: '700' },
  itemMeta: { fontSize: 12 },
  itemPrice: { fontSize: 15, fontWeight: '700' },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  infoText: { flex: 1, fontSize: 13, lineHeight: 19 },
  paymentHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  paidBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  paidBadgeText: { color: '#15803D', fontSize: 11, fontWeight: '700' },
  paymentMethodSub: { fontSize: 13, marginTop: -6, marginBottom: 4 },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  billLabel: { fontSize: 13 },
  billValue: { fontSize: 13, fontWeight: '600' },
  divider: { height: 1, marginVertical: 4 },
  totalLabel: { fontSize: 15, fontWeight: '700' },
  totalValue: { fontSize: 17, fontWeight: '800' },
  bottomActions: { gap: 10, marginTop: 4 },
  reorderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
  },
  reorderBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  cancelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FECACA',
    backgroundColor: '#FEF2F2',
  },
  cancelBtnText: { color: '#EF4444', fontSize: 14, fontWeight: '700' },
  notFoundBox: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  notFoundText: { fontSize: 15 },
});
