import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  Pressable,
  TextInput,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useShopStore } from '../../../../store/useShopStore';
import { useNavigation } from '@react-navigation/native';
import { useCartViewModel } from '../../../../features/cart/presentation/viewmodels/useCartViewModel';
import { useAddressesQuery } from '../../../../features/addresses/presentation/hooks/useAddressesQuery';

export default function CartScreen() {
  const {
    items: cart,
    summary,
    cartCount,
    isLoading,
    isFetching,
    isError,
    refetch,
    removeFromCart,
    updateQuantity,
    clearCart,
    isMutating,
  } = useCartViewModel();

  const { data: addresses = [] } = useAddressesQuery();
  const defaultPayment = useShopStore((s) => s.defaultPayment);
  const placeOrder = useShopStore((s) => s.placeOrder);
  const navigation = useNavigation<any>();

  const defaultAddress = addresses.find((a) => a.isDefault) ?? addresses[0];

  const [promoCode, setPromoCode] = useState('');
  const [discountApplied, setDiscountApplied] = useState(false);

  const cartTotal = summary.subtotal;
  const deliveryFee = summary.shipping;
  const tax = summary.tax;
  const discountAmount = discountApplied ? Math.round(cartTotal * 0.1) : 0;
  const finalTotal = Math.max(0, summary.total - discountAmount);

  const handleApplyPromo = () => {
    if (promoCode.trim().toUpperCase() === 'SHOE10') {
      setDiscountApplied(true);
      Alert.alert('Success!', '10% discount applied to your order.');
    } else {
      Alert.alert('Invalid Promo Code', 'Try using promo code: SHOE10');
    }
  };

  const handleClearCartConfirm = () => {
    Alert.alert('Clear Cart', 'Remove all items from your cart?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear All',
        style: 'destructive',
        onPress: () => {
          clearCart().catch(() => {
            Alert.alert('Error', 'Could not clear cart. Please try again.');
          });
        },
      },
    ]);
  };


 const handleContinueToPayment = () => {
  if (!defaultAddress) {
    Alert.alert(
      'Delivery Address Needed',
      'Please add a delivery address before continuing.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Add Address',
          onPress: () =>
            navigation.navigate('DeliveryAddresses', {
              selectMode: true,
            }),
        },
      ],
    );

    return;
  }

  navigation.navigate('PaymentSelection', {
    amount: finalTotal,
    addressId: defaultAddress.id,
    promoCode: discountApplied ? promoCode.trim().toUpperCase() : undefined,
  });
};

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Shopping Cart</Text>
        <View style={styles.headerRight}>
          <Text style={styles.headerCount}>{cartCount} Items</Text>
          {cart.length > 0 && (
            <Pressable
              onPress={handleClearCartConfirm}
              disabled={isMutating}
              hitSlop={8}
            >
              <Text style={styles.clearCartText}>Clear</Text>
            </Pressable>
          )}
        </View>
      </View>

      {isLoading ? (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color="#2563EB" />
          <Text style={[styles.emptySub, { marginTop: 12 }]}>
            Loading your cart...
          </Text>
        </View>
      ) : isError ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconCircle}>
            <Ionicons name="cloud-offline-outline" size={44} color="#EF4444" />
          </View>
          <Text style={styles.emptyTitle}>Could not load cart</Text>
          <Text style={styles.emptySub}>
            Please check your connection and try again.
          </Text>
          <Pressable style={styles.exploreBtn} onPress={() => refetch()}>
            <Text style={styles.exploreBtnText}>Retry</Text>
            <Ionicons name="refresh" size={18} color="#FFFFFF" />
          </Pressable>
        </View>
      ) : cart.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconCircle}>
            <Ionicons name="cart-outline" size={48} color="#94A3B8" />
          </View>
          <Text style={styles.emptyTitle}>Your Cart is Empty</Text>
          <Text style={styles.emptySub}>
            Looks like you haven't added any pairs of shoes to your cart yet.
          </Text>
          <Pressable
            style={styles.exploreBtn}
            onPress={() => navigation.navigate('HomeStack')}
          >
            <Text style={styles.exploreBtnText}>Shop Trending Shoes</Text>
            <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
          </Pressable>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading}
              onRefresh={async () => {
                await refetch();
              }}
            />
          }
        >
          <View style={styles.itemsSection}>
            {cart.map((item, index) => (
              <View
                key={`${item.product.id}-${item.size}-${index}`}
                style={styles.cartCard}
              >
                <Image
                  source={{ uri: item.product.image }}
                  style={styles.productImage}
                  resizeMode="cover"
                />

                <View style={styles.itemDetails}>
                  <View style={styles.itemHeaderRow}>
                    <Text style={styles.itemBrand}>{item.product.brand}</Text>
                    <Pressable
                      onPress={() =>
                        removeFromCart(item.product.id, item.size)
                      }
                      hitSlop={8}
                    >
                      <Ionicons
                        name="close-circle-outline"
                        size={20}
                        color="#94A3B8"
                      />
                    </Pressable>
                  </View>

                  <Text style={styles.itemName} numberOfLines={1}>
                    {item.product.name}
                  </Text>

                  <View style={styles.sizeRow}>
                    <View style={styles.sizeBadge}>
                      <Text style={styles.sizeBadgeText}>
                        Size: {item.size}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.itemFooterRow}>
                    <Text style={styles.itemPrice}>
                      ₹{(item.product.price * item.quantity).toLocaleString()}
                    </Text>

                    <View style={styles.quantityControl}>
                      <Pressable
                        style={styles.qtyBtn}
                        onPress={() =>
                          updateQuantity(
                            item.product.id,
                            item.quantity - 1,
                            item.size
                          )
                        }
                      >
                        <Ionicons name="remove" size={16} color="#0F172A" />
                      </Pressable>
                      <Text style={styles.qtyValue}>{item.quantity}</Text>
                      <Pressable
                        style={styles.qtyBtn}
                        onPress={() =>
                          updateQuantity(
                            item.product.id,
                            item.quantity + 1,
                            item.size
                          )
                        }
                      >
                        <Ionicons name="add" size={16} color="#0F172A" />
                      </Pressable>
                    </View>
                  </View>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.promoContainer}>
            <View style={styles.promoInputRow}>
              <Ionicons name="pricetag-outline" size={20} color="#64748B" />
              <TextInput
                style={styles.promoInput}
                placeholder="Enter Promo Code (Use SHOE10)"
                placeholderTextColor="#94A3B8"
                value={promoCode}
                onChangeText={setPromoCode}
                autoCapitalize="characters"
              />
              <Pressable
                style={[
                  styles.applyPromoBtn,
                  discountApplied && styles.appliedPromoBtn,
                ]}
                onPress={handleApplyPromo}
              >
                <Text style={styles.applyPromoText}>
                  {discountApplied ? 'Applied' : 'Apply'}
                </Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Order Summary</Text>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>
                ₹{cartTotal.toLocaleString()}
              </Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Delivery Fee</Text>
              <Text
                style={[
                  styles.summaryValue,
                  deliveryFee === 0 && styles.freeDeliveryText,
                ]}
              >
                {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
              </Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>GST (5%)</Text>
              <Text style={styles.summaryValue}>₹{tax.toLocaleString()}</Text>
            </View>

            {discountApplied && (
              <View style={styles.summaryRow}>
                <Text style={styles.discountLabel}>Promo Discount (10%)</Text>
                <Text style={styles.discountValue}>
                  -₹{discountAmount.toLocaleString()}
                </Text>
              </View>
            )}

            <View style={styles.divider} />

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total Amount</Text>
              <Text style={styles.totalValue}>
                ₹{finalTotal.toLocaleString()}
              </Text>
            </View>
          </View>

          <View style={styles.checkoutOptionsCard}>
            <Pressable
              style={styles.checkoutOptionRow}
              onPress={() =>
                navigation.navigate('DeliveryAddresses', { selectMode: true })
              }
            >
              <Ionicons name="location-outline" size={20} color="#2563EB" />
              <View style={styles.checkoutOptionText}>
                <Text style={styles.checkoutOptionTitle}>
                  Deliver to: {defaultAddress ? defaultAddress.label : 'Select Address'}
                </Text>
                <Text style={styles.checkoutOptionSub} numberOfLines={1}>
                  {defaultAddress ? `${defaultAddress.houseNo}, ${defaultAddress.city} - ${defaultAddress.pincode}`
                    : 'Tap to add or select delivery address'}
                </Text>
              </View>
              <Text style={styles.changeLinkText}>Change</Text>
            </Pressable>

            <View style={styles.optionDivider} />

            <Pressable
              style={styles.checkoutOptionRow}
              onPress={() =>
                navigation.navigate('PaymentMethods', { selectMode: true })
              }
            >
              <Ionicons name="card-outline" size={20} color="#2563EB" />
              <View style={styles.checkoutOptionText}>
                <Text style={styles.checkoutOptionTitle}>Payment Method</Text>
                <Text style={styles.checkoutOptionSub} numberOfLines={1}>
                  {defaultPayment.label}
                </Text>
              </View>
              <Text style={styles.changeLinkText}>Change</Text>
            </Pressable>
          </View>

          <Pressable
            style={styles.checkoutBtn}
            onPress={handleContinueToPayment}
          >
            <Text style={styles.checkoutBtnText}>
              Continue to Payment • ₹{finalTotal.toLocaleString()}
            </Text>
          </Pressable>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  headerCount: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '600',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  clearCartText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#EF4444',
  },
  scrollContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  itemsSection: {
    gap: 12,
  },
  cartCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  productImage: {
    width: 95,
    height: 95,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
  },
  itemDetails: {
    flex: 1,
    marginLeft: 14,
    justifyContent: 'space-between',
  },
  itemHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemBrand: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2563EB',
    textTransform: 'uppercase',
  },
  itemName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 2,
  },
  sizeRow: {
    flexDirection: 'row',
    marginTop: 4,
  },
  sizeBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  sizeBadgeText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '600',
  },
  itemFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  qtyBtn: {
    padding: 6,
    paddingHorizontal: 8,
  },
  qtyValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
    paddingHorizontal: 6,
  },
  promoContainer: {
    marginTop: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 6,
  },
  promoInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  promoInput: {
    flex: 1,
    fontSize: 14,
    marginLeft: 8,
    color: '#0F172A',
  },
  applyPromoBtn: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  appliedPromoBtn: {
    backgroundColor: '#16A34A',
  },
  applyPromoText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 18,
    marginTop: 18,
  },
  summaryTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 14,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#64748B',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  freeDeliveryText: {
    color: '#16A34A',
    fontWeight: '700',
  },
  discountLabel: {
    fontSize: 14,
    color: '#16A34A',
    fontWeight: '600',
  },
  discountValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#16A34A',
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 10,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#2563EB',
  },
  checkoutOptionsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    marginTop: 14,
    gap: 10,
  },
  checkoutOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkoutOptionText: {
    flex: 1,
  },
  checkoutOptionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  checkoutOptionSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  changeLinkText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2563EB',
  },
  optionDivider: {
    height: 1,
    backgroundColor: '#E2E8F0',
  },
  checkoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#2563EB',
    borderRadius: 16,
    paddingVertical: 16,
    marginTop: 20,
    shadowColor: '#2563EB',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 4,
  },
  checkoutBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyIconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  emptySub: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
  },
  exploreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#2563EB',
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 14,
    marginTop: 22,
  },
  exploreBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
