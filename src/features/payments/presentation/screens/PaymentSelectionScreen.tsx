
import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRoute, useNavigation } from '@react-navigation/native';

type PaymentMethod =
  | 'PHONEPE'
  | 'GOOGLE_PAY'
  | 'PAYTM'
  | 'UPI'
  | 'CARD'
  | 'COD';

const paymentOptions: {
  id: PaymentMethod;
  label: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  {
    id: 'PHONEPE',
    label: 'PhonePe',
    description: 'Pay using PhonePe',
    icon: 'phone-portrait-outline',
  },
  {
    id: 'GOOGLE_PAY',
    label: 'Google Pay',
    description: 'Pay using Google Pay',
    icon: 'logo-google',
  },
  {
    id: 'PAYTM',
    label: 'Paytm',
    description: 'Pay using Paytm',
    icon: 'wallet-outline',
  },
  {
    id: 'UPI',
    label: 'Other UPI',
    description: 'Enter your UPI ID',
    icon: 'qr-code-outline',
  },
  {
    id: 'CARD',
    label: 'Credit / Debit Card',
    description: 'Visa, Mastercard and RuPay',
    icon: 'card-outline',
  },
  {
    id: 'COD',
    label: 'Cash on Delivery',
    description: 'Pay when your order arrives',
    icon: 'cash-outline',
  },
];

export default function PaymentSelectionScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const amount = route.params?.amount ?? 0;
  const addressId = route.params?.addressId;
  const promoCode = route.params?.promoCode;

  const [selectedMethod, setSelectedMethod] =
    useState<PaymentMethod | null>(null);

  const handleContinue = () => {
    if (!selectedMethod) {
      return;
    }

    navigation.navigate('PaymentProcessing', {
      paymentMethod: selectedMethod,
      amount,
      addressId,
      promoCode,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          hitSlop={8}
        >
          <Ionicons name="arrow-back" size={22} color="#0F172A" />
        </Pressable>
        <Text style={styles.headerTitle}>Checkout</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Payment Method</Text>
        <Text style={styles.subtitle}>
          Choose how you want to pay for your order.
        </Text>

        <View style={styles.options}>
          {paymentOptions.map((option) => {
            const isSelected = selectedMethod === option.id;

            return (
              <Pressable
                key={option.id}
                style={[
                  styles.option,
                  isSelected && styles.selectedOption,
                ]}
                onPress={() => setSelectedMethod(option.id)}
              >
                <Ionicons
                  name={option.icon}
                  size={25}
                  color="#2563EB"
                />

                <View style={styles.optionInfo}>
                  <Text style={styles.optionTitle}>
                    {option.label}
                  </Text>
                  <Text style={styles.optionDescription}>
                    {option.description}
                  </Text>
                </View>

                <Ionicons
                  name={
                    isSelected
                      ? 'radio-button-on'
                      : 'radio-button-off'
                  }
                  size={22}
                  color={isSelected ? '#2563EB' : '#94A3B8'}
                />
              </Pressable>
            );
          })}
        </View>

        <View style={styles.bottom}>
          <Text style={styles.amount}>
            Total: ₹{Number(amount).toLocaleString('en-IN')}
          </Text>

          <Pressable
            style={[
              styles.button,
              !selectedMethod && styles.disabledButton,
            ]}
            disabled={!selectedMethod}
            onPress={handleContinue}
          >
            <Text style={styles.buttonText}>
              Continue
            </Text>
            <Ionicons
              name="arrow-forward"
              size={20}
              color="#FFFFFF"
            />
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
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
  content: {
    padding: 20,
    flexGrow: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 6,
    marginBottom: 22,
  },
  options: {
    gap: 12,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  selectedOption: {
    borderColor: '#2563EB',
    backgroundColor: '#EFF6FF',
  },
  optionInfo: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  optionDescription: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
  },
  bottom: {
    marginTop: 'auto',
    paddingTop: 24,
  },
  amount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 14,
  },
  button: {
    backgroundColor: '#2563EB',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  disabledButton: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
