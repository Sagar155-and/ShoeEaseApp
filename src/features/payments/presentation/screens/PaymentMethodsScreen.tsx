
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Modal,
  Alert,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type {
  RootStackParamList,
  CardBrand,
} from '../../../../navigation/types';

import { useShopStore } from '../../../../store/useShopStore';
import { useTheme } from '../../../../theme/useTheme';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'PaymentMethods'
>;

export default function PaymentMethodsScreen({
  route,
  navigation,
}: Props) {
  const selectMode = route.params?.selectMode ?? false;
  const { theme } = useTheme();

  const upiMethods = useShopStore((s) => s.upiMethods);
  const savedCards = useShopStore((s) => s.savedCards);
  const defaultPayment = useShopStore((s) => s.defaultPayment);

  const addUpiMethod = useShopStore((s) => s.addUpiMethod);
  const deleteUpiMethod = useShopStore((s) => s.deleteUpiMethod);
  const setDefaultUpi = useShopStore((s) => s.setDefaultUpi);

  const addSavedCard = useShopStore((s) => s.addSavedCard);
  const deleteSavedCard = useShopStore((s) => s.deleteSavedCard);
  const setDefaultCard = useShopStore((s) => s.setDefaultCard);

  const setDefaultPayment = useShopStore(
    (s) => s.setDefaultPayment
  );

  // Modal states
  const [upiModalVisible, setUpiModalVisible] = useState(false);
  const [cardModalVisible, setCardModalVisible] = useState(false);

  // UPI form
  const [upiId, setUpiId] = useState('');

  // Card form
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [expiry, setExpiry] = useState('');

  const primary = theme.colors.primary;
  const textColor = theme.colors.text;
  const secondary = theme.colors.secondaryText;

  const notify = (message: string) => {
    Alert.alert('Payment Methods', message);
  };

  const selectMethod = (action: () => void) => {
    action();

    if (selectMode) {
      navigation.goBack();
    } else {
      notify('Default payment method updated');
    }
  };

  // Add UPI
  const handleAddUpi = () => {
    const value = upiId.trim().toLowerCase();
    const upiRegex = /^[a-z0-9._-]{2,}@[a-z0-9]{2,}$/;

    if (!upiRegex.test(value)) {
      notify('Please enter a valid UPI ID');
      return;
    }

    if (upiMethods.some((item) => item.upiId === value)) {
      notify('UPI ID already exists');
      return;
    }

    addUpiMethod({
      provider: 'Google Pay',
      upiId: value,
      isVerified: true,
      isDefault: upiMethods.length === 0,
    });

    setUpiId('');
    setUpiModalVisible(false);
    notify('UPI ID added');
  };

  // Remove UPI
  const handleDeleteUpi = (id: string) => {
    Alert.alert('Remove UPI', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => deleteUpiMethod(id),
      },
    ]);
  };

  // Add Card - demo only
  const handleAddCard = () => {
    const digits = cardNumber.replace(/\D/g, '');

    if (digits.length < 15) {
      notify('Enter a valid card number');
      return;
    }

    if (cardHolder.trim().length < 3) {
      notify('Enter cardholder name');
      return;
    }

    if (!/^\d{2}\/\d{2}$/.test(expiry)) {
      notify('Enter expiry in MM/YY format');
      return;
    }

    let brand: CardBrand = 'RuPay';

    if (digits.startsWith('4')) brand = 'Visa';
    else if (digits.startsWith('5')) brand = 'Mastercard';
    else if (digits.startsWith('3')) brand = 'Amex';

    addSavedCard({
      brand,
      last4: digits.slice(-4),
      holderName: cardHolder.trim().toUpperCase(),
      expiry,
      cardColor: '#1E3A8A',
      isDefault: savedCards.length === 0,
    });

    setCardNumber('');
    setCardHolder('');
    setExpiry('');
    setCardModalVisible(false);

    notify('Card added');
  };

  // Remove Card
  const handleDeleteCard = (id: string) => {
    Alert.alert('Remove Card', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => deleteSavedCard(id),
      },
    ]);
  };

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: theme.colors.background },
      ]}
    >
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={textColor} />
        </Pressable>

        <Text style={[styles.title, { color: textColor }]}>
          Payment Methods
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Default payment */}
        <View
          style={[
            styles.section,
            { backgroundColor: theme.colors.surface },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: textColor }]}>
            Default Payment
          </Text>

          <Text style={{ color: secondary }}>
            {defaultPayment.label}
          </Text>
        </View>

        {/* UPI */}
        <View
          style={[
            styles.section,
            { backgroundColor: theme.colors.surface },
          ]}
        >
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>
              UPI
            </Text>

            <Pressable onPress={() => setUpiModalVisible(true)}>
              <Text style={{ color: primary }}>+ Add UPI</Text>
            </Pressable>
          </View>

          {upiMethods.length === 0 ? (
            <Text style={{ color: secondary }}>
              No UPI IDs added yet.
            </Text>
          ) : (
            upiMethods.map((upi) => {
              const selected =
                defaultPayment.type === 'UPI' &&
                defaultPayment.methodId === upi.id;

              return (
                <View key={upi.id} style={styles.methodRow}>
                  <Pressable
                    style={styles.methodInfo}
                    onPress={() =>
                      selectMethod(() => setDefaultUpi(upi.id))
                    }
                  >
                    <Text style={{ color: textColor }}>
                      {upi.upiId}
                    </Text>
                    <Text style={{ color: secondary, fontSize: 12 }}>
                      {upi.provider}
                    </Text>
                  </Pressable>

                  <Ionicons
                    name={
                      selected
                        ? 'radio-button-on'
                        : 'radio-button-off'
                    }
                    size={22}
                    color={primary}
                  />

                  <Pressable
                    onPress={() => handleDeleteUpi(upi.id)}
                    hitSlop={8}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={19}
                      color="#EF4444"
                    />
                  </Pressable>
                </View>
              );
            })
          )}
        </View>

        {/* Cards */}
        <View
          style={[
            styles.section,
            { backgroundColor: theme.colors.surface },
          ]}
        >
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>
              Cards
            </Text>

            <Pressable onPress={() => setCardModalVisible(true)}>
              <Text style={{ color: primary }}>+ Add Card</Text>
            </Pressable>
          </View>

          {savedCards.length === 0 ? (
            <Text style={{ color: secondary }}>
              No cards saved yet.
            </Text>
          ) : (
            savedCards.map((card) => {
              const selected =
                defaultPayment.type === 'CARD' &&
                defaultPayment.methodId === card.id;

              return (
                <View key={card.id} style={styles.methodRow}>
                  <Pressable
                    style={styles.methodInfo}
                    onPress={() =>
                      selectMethod(() => setDefaultCard(card.id))
                    }
                  >
                    <Text style={{ color: textColor }}>
                      {card.brand} •••• {card.last4}
                    </Text>
                    <Text style={{ color: secondary, fontSize: 12 }}>
                      {card.holderName}
                    </Text>
                  </Pressable>

                  <Ionicons
                    name={
                      selected
                        ? 'radio-button-on'
                        : 'radio-button-off'
                    }
                    size={22}
                    color={primary}
                  />

                  <Pressable
                    onPress={() => handleDeleteCard(card.id)}
                    hitSlop={8}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={19}
                      color="#EF4444"
                    />
                  </Pressable>
                </View>
              );
            })
          )}
        </View>

        {/* COD */}
        <View
          style={[
            styles.section,
            { backgroundColor: theme.colors.surface },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: textColor }]}>
            Other Options
          </Text>

          <Pressable
            style={styles.methodRow}
            onPress={() =>
              selectMethod(() =>
                setDefaultPayment({
                  type: 'COD',
                  label: 'Cash on Delivery',
                })
              )
            }
          >
            <Text style={[styles.methodInfo, { color: textColor }]}>
              Cash on Delivery
            </Text>

            <Ionicons
              name={
                defaultPayment.type === 'COD'
                  ? 'radio-button-on'
                  : 'radio-button-off'
              }
              size={22}
              color={primary}
            />
          </Pressable>
        </View>
      </ScrollView>

      <Modal
        visible={upiModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setUpiModalVisible(false)}
      >
        <View style={styles.overlay}>
          <View
            style={[
              styles.modal,
              { backgroundColor: theme.colors.surface },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: textColor }]}>
              Add UPI ID
            </Text>

            <TextInput
              style={[
                styles.input,
                {
                  color: textColor,
                  borderColor: theme.colors.border,
                },
              ]}
              placeholder="example@upi"
              placeholderTextColor={secondary}
              autoCapitalize="none"
              value={upiId}
              onChangeText={setUpiId}
            />

            <Pressable
              style={[styles.button, { backgroundColor: primary }]}
              onPress={handleAddUpi}
            >
              <Text style={styles.buttonText}>Save UPI</Text>
            </Pressable>

            <Pressable onPress={() => setUpiModalVisible(false)}>
              <Text style={{ color: secondary, textAlign: 'center' }}>
                Cancel
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Add Card Modal */}
      <Modal
        visible={cardModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setCardModalVisible(false)}
      >
        <View style={styles.overlay}>
          <View
            style={[
              styles.modal,
              { backgroundColor: theme.colors.surface },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: textColor }]}>
              Add Card (Demo)
            </Text>

            <TextInput
              style={[styles.input, { color: textColor, borderColor: theme.colors.border }]}
              placeholder="Card Number"
              placeholderTextColor={secondary}
              keyboardType="number-pad"
              maxLength={19}
              value={cardNumber}
              onChangeText={setCardNumber}
            />

            <TextInput
              style={[styles.input, { color: textColor, borderColor: theme.colors.border }]}
              placeholder="Cardholder Name"
              placeholderTextColor={secondary}
              value={cardHolder}
              onChangeText={setCardHolder}
            />

            <TextInput
              style={[styles.input, { color: textColor, borderColor: theme.colors.border }]}
              placeholder="Expiry MM/YY"
              placeholderTextColor={secondary}
              keyboardType="number-pad"
              maxLength={5}
              value={expiry}
              onChangeText={setExpiry}
            />

            <Pressable
              style={[styles.button, { backgroundColor: primary }]}
              onPress={handleAddCard}
            >
              <Text style={styles.buttonText}>Save Card</Text>
            </Pressable>

            <Pressable onPress={() => setCardModalVisible(false)}>
              <Text style={{ color: secondary, textAlign: 'center' }}>
                Cancel
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
  },
  content: {
    padding: 16,
    gap: 14,
  },
  section: {
    padding: 16,
    borderRadius: 12,
    gap: 14,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  methodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#CBD5E1',
  },
  methodInfo: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modal: {
    padding: 20,
    borderRadius: 16,
    gap: 14,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
  },
  button: {
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
