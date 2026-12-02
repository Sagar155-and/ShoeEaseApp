import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../../../../navigation/types';
import { useAddressesQuery } from '../../../../features/addresses/presentation/hooks/useAddressesQuery';
import { useDependencies } from '../../../../di/dependenciesProvider';
import {
  useInitiatePaymentMutation,
  useVerifyPaymentMutation,
} from '../../../../features/payments/presentation/hooks/usePaymentMutations';
import type { PaymentResponseDto } from '../../../../features/payments/data/models/payment.dto';

type PaymentProcessingRouteProp = RouteProp<RootStackParamList, 'PaymentProcessing'>;
type PaymentProcessingNavProp = NativeStackNavigationProp<
  RootStackParamList,
  'PaymentProcessing'
>;

const PAYMENT_META: Record<
  PaymentProcessingRouteProp['params']['paymentMethod'],
  { label: string; icon: keyof typeof Ionicons.glyphMap }
> = {
  PHONEPE: { label: 'PhonePe', icon: 'phone-portrait-outline' },
  GOOGLE_PAY: { label: 'Google Pay', icon: 'logo-google' },
  PAYTM: { label: 'Paytm', icon: 'wallet-outline' },
  UPI: { label: 'UPI', icon: 'qr-code-outline' },
  CARD: { label: 'Credit / Debit Card', icon: 'card-outline' },
  COD: { label: 'Cash on Delivery', icon: 'cash-outline' },
};

const createIdempotencyKey = () =>
  `idem_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

const extractErrorMessage = (error: unknown): string => {
  const err = error as {
    response?: { data?: { message?: string } };
    message?: string;
  };
  return (
    err?.response?.data?.message ||
    err?.message ||
    'Something went wrong while processing your payment.'
  );
};

const PaymentProcessingScreen = () => {
  const navigation = useNavigation<PaymentProcessingNavProp>();
  const route = useRoute<PaymentProcessingRouteProp>();

  const { paymentMethod, amount, addressId, promoCode } = route.params;
  const meta = PAYMENT_META[paymentMethod];

  const { data: addresses = [] } = useAddressesQuery();
  const defaultAddress = addresses.find((a) => a.isDefault) ?? addresses[0];
  const resolvedAddressId = addressId ?? defaultAddress?.id;

  const { getPaymentStatusUseCase } = useDependencies();
  const initiateMutation = useInitiatePaymentMutation();
  const verifyMutation = useVerifyPaymentMutation();

  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [paymentResult, setPaymentResult] = useState<PaymentResponseDto | null>(null);

  const idempotencyKeyRef = useRef(createIdempotencyKey());
  const autoStartedRef = useRef(false);

  const [upiId, setUpiId] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

  const pollUntilTerminal = useCallback(
    async (transactionId: string): Promise<PaymentResponseDto> => {
      for (let attempt = 0; attempt < 5; attempt++) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        const statusRes = await getPaymentStatusUseCase.execute(transactionId);
        if (
          statusRes.status === 'PAID' ||
          statusRes.status === 'FAILED' ||
          statusRes.status === 'COD'
        ) {
          return statusRes;
        }
      }
      throw new Error('Payment verification timed out. Please check your orders.');
    },
    [getPaymentStatusUseCase]
  );

  const executePaymentFlow = useCallback(
    async (extra?: { upiId?: string; cardToken?: string }) => {
      setErrorMessage(null);
      setIsProcessing(true);

      try {
        if (!resolvedAddressId) {
          throw new Error('Please add a delivery address before placing your order.');
        }

        const initiated = await initiateMutation.mutateAsync({
          idempotencyKey: idempotencyKeyRef.current,
          payload: {
            paymentMethod,
            addressId: resolvedAddressId,
            promoCode,
            upiId: extra?.upiId,
            cardToken: extra?.cardToken,
            simulateOutcome: 'SUCCESS',
          },
        });

        if (paymentMethod === 'COD' || initiated.status === 'COD') {
          if (!initiated.orderId) {
            throw new Error('Order ID missing from COD response.');
          }
          setIsProcessing(false);
          navigation.replace('OrderTracking', { orderId: initiated.orderId });
          return;
        }

        let finalResult = await verifyMutation.mutateAsync({
          transactionId: initiated.transactionId,
          gatewayPaymentId: `gw_pay_${initiated.transactionId}`,
          simulateOutcome: 'SUCCESS',
        });

        if (
          finalResult.status === 'PENDING' ||
          finalResult.status === 'PROCESSING'
        ) {
          finalResult = await pollUntilTerminal(initiated.transactionId);
        }

        if (finalResult.status === 'FAILED') {
          throw new Error(finalResult.failureReason || 'Payment failed at gateway.');
        }

        setPaymentResult(finalResult);
        setIsProcessing(false);
        setIsSuccess(true);
      } catch (err) {
        setIsProcessing(false);
        setErrorMessage(extractErrorMessage(err));
        idempotencyKeyRef.current = createIdempotencyKey();
      }
    },
    [
      initiateMutation,
      navigation,
      paymentMethod,
      pollUntilTerminal,
      promoCode,
      resolvedAddressId,
      verifyMutation,
    ]
  );

  useEffect(() => {
    if (
      (paymentMethod === 'PHONEPE' ||
        paymentMethod === 'GOOGLE_PAY' ||
        paymentMethod === 'PAYTM') &&
      !autoStartedRef.current
    ) {
      autoStartedRef.current = true;
      executePaymentFlow();
    }
  }, [executePaymentFlow, paymentMethod]);

  const handlePay = () => {
    if (paymentMethod === 'UPI') {
      if (!/^[\w.-]+@[\w.-]+$/.test(upiId.trim())) {
        Alert.alert('Invalid UPI ID', 'Please enter a valid UPI ID (e.g. name@upi).');
        return;
      }
      executePaymentFlow({ upiId: upiId.trim() });
      return;
    }

    if (paymentMethod === 'CARD') {
      const digits = cardNumber.replace(/\s/g, '');
      if (
        !cardHolder.trim() ||
        digits.length !== 16 ||
        !/^\d{2}\/\d{2}$/.test(expiry) ||
        cvv.length !== 3
      ) {
        Alert.alert(
          'Invalid Card Details',
          'Please check your card number, expiry, and CVV.'
        );
        return;
      }
      executePaymentFlow({ cardToken: `tok_${digits.slice(-4)}` });
      return;
    }

    executePaymentFlow();
  };

  const handleDone = () => {
    if (!paymentResult?.orderId) return;
    navigation.replace('OrderTracking', {
      orderId: paymentResult.orderId,
    });
  };

  const formatCardNumber = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const formatExpiry = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    if (digits.length <= 2) return digits;
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  };

  if (isProcessing) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.center}>
          <View style={styles.processingBadge}>
            <ActivityIndicator size="large" color="#2563EB" />
          </View>
          <Text style={styles.heading}>
            {paymentMethod === 'COD' ? 'Confirming Order' : 'Processing Payment'}
          </Text>
          <Text style={styles.subText}>
            {paymentMethod === 'COD'
              ? 'Placing your order and generating tracking details...'
              : `Authorizing ₹${amount.toLocaleString('en-IN')} via ${meta.label}...`}
          </Text>
          <View style={styles.secureRow}>
            <Ionicons name="shield-checkmark-outline" size={16} color="#16A34A" />
            <Text style={styles.secureText}>256-bit Encrypted Checkout</Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (errorMessage) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.center}>
          <View style={styles.errorIcon}>
            <Ionicons name="close" size={40} color="#FFFFFF" />
          </View>
          <Text style={styles.successTitle}>Payment Failed</Text>
          <Text style={styles.subText}>{errorMessage}</Text>
          <Pressable
            style={styles.primaryButton}
            onPress={() => {
              setErrorMessage(null);
              if (
                paymentMethod === 'PHONEPE' ||
                paymentMethod === 'GOOGLE_PAY' ||
                paymentMethod === 'PAYTM'
              ) {
                executePaymentFlow();
              }
            }}
          >
            <Text style={styles.buttonText}>Try Again</Text>
          </Pressable>
          <Pressable
            style={styles.secondaryButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.secondaryButtonText}>Change Payment Method</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (isSuccess && paymentResult) {
    const paidAmount = paymentResult.amount ?? amount;
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.center}>
          <View style={styles.successIcon}>
            <Ionicons name="checkmark" size={42} color="#FFFFFF" />
          </View>

          <Text style={styles.successTitle}>Payment Successful!</Text>
          <Text style={styles.subText}>
            Your order #{paymentResult.orderNumber ?? ''} is confirmed and being prepared.
          </Text>

          <View style={styles.receipt}>
            <Text style={styles.receiptLabel}>Payment Receipt</Text>

            <View style={styles.receiptRow}>
              <Text style={styles.receiptKey}>Order Number</Text>
              <Text style={styles.receiptValue}>
                #{paymentResult.orderNumber ?? 'SE-2026'}
              </Text>
            </View>

            <View style={styles.receiptRow}>
              <Text style={styles.receiptKey}>Payment Method</Text>
              <Text style={styles.receiptValue}>{meta.label}</Text>
            </View>

            <View style={styles.receiptRow}>
              <Text style={styles.receiptKey}>Amount Paid</Text>
              <Text style={styles.receiptValue}>
                ₹{paidAmount.toLocaleString('en-IN')}
              </Text>
            </View>

            <View style={styles.receiptRow}>
              <Text style={styles.receiptKey}>Status</Text>
              <View style={styles.statusPill}>
                <Text style={styles.paid}>{paymentResult.status}</Text>
              </View>
            </View>

            <View style={[styles.receiptRow, { marginBottom: 0 }]}>
              <Text style={styles.receiptKey}>Transaction Ref</Text>
              <Text style={styles.receiptValue}>
                {paymentResult.transactionRef ?? paymentResult.transactionId}
              </Text>
            </View>
          </View>

          <Pressable style={styles.primaryButton} onPress={handleDone}>
            <Text style={styles.buttonText}>Done</Text>
            <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Pressable
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          hitSlop={8}
        >
          <Ionicons name="arrow-back" size={22} color="#0F172A" />
        </Pressable>
        <Text style={styles.headerTitle}>{meta.label}</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.amountCard}>
          <View style={styles.amountLeft}>
            <Text style={styles.amountCaption}>
              {paymentMethod === 'COD' ? 'Payable on Delivery' : 'Amount to Pay'}
            </Text>
            <Text style={styles.amount}>₹{amount.toLocaleString('en-IN')}</Text>
          </View>
          <View style={styles.methodChip}>
            <Ionicons name={meta.icon} size={18} color="#2563EB" />
            <Text style={styles.methodChipText}>{meta.label}</Text>
          </View>
        </View>

        {paymentMethod === 'UPI' && (
          <View style={styles.formCard}>
            <Text style={styles.label}>Enter UPI ID</Text>
            <TextInput
              style={styles.input}
              placeholder="yourname@okaxis"
              placeholderTextColor="#94A3B8"
              value={upiId}
              onChangeText={setUpiId}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <Text style={styles.helperText}>
              You will receive a collect request in your UPI app.
            </Text>
          </View>
        )}

        {paymentMethod === 'CARD' && (
          <View style={styles.formCard}>
            <Text style={styles.label}>Cardholder Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Name on card"
              placeholderTextColor="#94A3B8"
              value={cardHolder}
              onChangeText={setCardHolder}
            />

            <Text style={[styles.label, styles.fieldSpacing]}>Card Number</Text>
            <TextInput
              style={styles.input}
              placeholder="1234 5678 9012 3456"
              placeholderTextColor="#94A3B8"
              value={formatCardNumber(cardNumber)}
              onChangeText={(value) =>
                setCardNumber(value.replace(/\D/g, '').slice(0, 16))
              }
              keyboardType="number-pad"
              maxLength={19}
            />

            <View style={[styles.cardRow, styles.fieldSpacing]}>
              <View style={styles.cardField}>
                <Text style={styles.label}>Expiry</Text>
                <TextInput
                  style={styles.input}
                  placeholder="MM/YY"
                  placeholderTextColor="#94A3B8"
                  value={expiry}
                  onChangeText={(value) => setExpiry(formatExpiry(value))}
                  keyboardType="number-pad"
                  maxLength={5}
                />
              </View>

              <View style={styles.cardField}>
                <Text style={styles.label}>CVV</Text>
                <TextInput
                  style={styles.input}
                  placeholder="123"
                  placeholderTextColor="#94A3B8"
                  value={cvv}
                  onChangeText={(value) =>
                    setCvv(value.replace(/\D/g, '').slice(0, 3))
                  }
                  keyboardType="number-pad"
                  secureTextEntry
                  maxLength={3}
                />
              </View>
            </View>
          </View>
        )}

        {paymentMethod === 'COD' && (
          <View style={styles.codCard}>
            <View style={styles.codIconRow}>
              <View style={styles.codIconCircle}>
                <Ionicons name="cash-outline" size={26} color="#16A34A" />
              </View>
              <View style={styles.codTextCol}>
                <Text style={styles.codTitle}>Pay at Your Doorstep</Text>
                <Text style={styles.codSubtitle}>
                  Pay via Cash or UPI QR when your ShoeEase order arrives.
                </Text>
              </View>
            </View>

            {defaultAddress && (
              <View style={styles.addressPreview}>
                <Ionicons name="location-outline" size={18} color="#2563EB" />
                <View style={{ flex: 1 }}>
                  <Text style={styles.addressLabel}>
                    Delivering to {defaultAddress.label}
                  </Text>
                  <Text style={styles.addressText} numberOfLines={2}>
                    {defaultAddress.houseNo}, {defaultAddress.street},{' '}
                    {defaultAddress.city} - {defaultAddress.pincode}
                  </Text>
                </View>
              </View>
            )}
          </View>
        )}

        <View style={styles.bottomArea}>
          <View style={styles.secureRow}>
            <Ionicons name="shield-checkmark-outline" size={16} color="#16A34A" />
            <Text style={styles.secureText}>Safe & Secure Payments</Text>
          </View>

          {(paymentMethod === 'UPI' ||
            paymentMethod === 'CARD' ||
            paymentMethod === 'COD') && (
            <Pressable style={styles.primaryButton} onPress={handlePay}>
              <Text style={styles.buttonText}>
                {paymentMethod === 'COD'
                  ? 'Confirm Order'
                  : `Pay ₹${amount.toLocaleString('en-IN')}`}
              </Text>
              <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
            </Pressable>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default PaymentProcessingScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
  },
  headerSpacer: {
    width: 36,
  },
  container: {
    flexGrow: 1,
    padding: 20,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#F8FAFC',
  },
  processingBadge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  amountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 16,
  },
  amountLeft: {
    gap: 4,
  },
  amountCaption: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
  },
  amount: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0F172A',
  },
  methodChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  methodChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2563EB',
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  codCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 16,
  },
  codIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  codIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  codTextCol: {
    flex: 1,
  },
  codTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  codSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 4,
    lineHeight: 18,
  },
  addressPreview: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  addressLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 2,
  },
  addressText: {
    fontSize: 12,
    color: '#475569',
    lineHeight: 17,
  },
  heading: {
    fontSize: 21,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 8,
  },
  fieldSpacing: {
    marginTop: 14,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 15,
    color: '#0F172A',
    backgroundColor: '#F8FAFC',
  },
  helperText: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 8,
  },
  cardRow: {
    flexDirection: 'row',
    gap: 12,
  },
  cardField: {
    flex: 1,
  },
  bottomArea: {
    marginTop: 'auto',
    paddingTop: 24,
  },
  secureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 14,
  },
  secureText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
  },
  primaryButton: {
    width: '100%',
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
  },
  secondaryButton: {
    width: '100%',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
  },
  secondaryButtonText: {
    color: '#0F172A',
    fontSize: 15,
    fontWeight: '600',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  subText: {
    color: '#64748B',
    textAlign: 'center',
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
  },
  successIcon: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#16A34A',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  errorIcon: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0F172A',
  },
  receipt: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 14,
    marginTop: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  receiptLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 14,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  receiptKey: {
    fontSize: 13,
    color: '#64748B',
  },
  receiptValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
    textAlign: 'right',
  },
  statusPill: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  paid: {
    color: '#16A34A',
    fontSize: 11,
    fontWeight: '800',
  },
});
