import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Modal,
  TextInput,
  Switch,
  Alert,
  Platform,
  ToastAndroid,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type {
  AddressLabel,
  DeliveryAddress,
  RootStackParamList,
} from '../../../../navigation/types';
import { useShopStore } from '../../../../store/useShopStore';
import { useTheme } from '../../../../theme/useTheme';
import {
  useAddressesQuery,
  useCreateAddressMutation,
  useDeleteAddressMutation,
} from '../../../../features/addresses/presentation/hooks/useAddressesQuery';

type Props = NativeStackScreenProps<RootStackParamList, 'DeliveryAddresses'>;

const ADDRESS_LABELS: AddressLabel[] = ['Home', 'Work', 'Other'];

const getLabelIcon = (label: AddressLabel) => {
  switch (label) {
    case 'Home':
      return 'home-outline' as const;
    case 'Work':
      return 'briefcase-outline' as const;
    default:
      return 'location-outline' as const;
  }
};

type FormState = {
  label: AddressLabel;
  fullName: string;
  phone: string;
  houseNo: string;
  street: string;
  landmark: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
};

const emptyForm: FormState = {
  label: 'Home',
  fullName: '',
  phone: '',
  houseNo: '',
  street: '',
  landmark: '',
  city: '',
  state: '',
  pincode: '',
  isDefault: false,
};

export default function DeliveryAddressesScreen({ route, navigation }: Props) {
  const selectMode = route.params?.selectMode ?? false;
  const { theme } = useTheme();

  const { data: addresses = [] } = useAddressesQuery();
  const createAddressMutation = useCreateAddressMutation();
  const deleteAddressMutation = useDeleteAddressMutation();
  const updateAddress = useShopStore((s) => s.updateAddress);
  const setDefaultAddress = useShopStore((s) => s.setDefaultAddress);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    if (Platform.OS === 'android') {
      ToastAndroid.show(msg, ToastAndroid.SHORT);
    } else {
      Alert.alert('ShoeEase', msg);
    }
  };

  const openAddModal = () => {
    setEditingId(null);
    setForm({ ...emptyForm, isDefault: addresses.length === 0 });
    setFormError(null);
    setModalVisible(true);
  };

  const openEditModal = (address: DeliveryAddress) => {
    setEditingId(address.id);
    setForm({
      label: address.label,
      fullName: address.fullName,
      phone: address.phone,
      houseNo: address.houseNo,
      street: address.street,
      landmark: address.landmark ?? '',
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      isDefault: address.isDefault,
    });
    setFormError(null);
    setModalVisible(true);
  };

  const handleSave = async () => {
    const trimmedName = form.fullName.trim();
    const trimmedPhone = form.phone.replace(/\D/g, '');
    const trimmedHouse = form.houseNo.trim();
    const trimmedStreet = form.street.trim();
    const trimmedCity = form.city.trim();
    const trimmedState = form.state.trim();
    const trimmedPin = form.pincode.replace(/\D/g, '');

    if (trimmedName.length < 2) {
      setFormError('Please enter recipient full name.');
      return;
    }
    if (trimmedPhone.length !== 10) {
      setFormError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!trimmedHouse || !trimmedStreet) {
      setFormError('Please enter house/flat no. and street/area.');
      return;
    }
    if (!trimmedCity || !trimmedState) {
      setFormError('Please enter city and state.');
      return;
    }
    if (trimmedPin.length !== 6) {
      setFormError('Please enter a valid 6-digit pincode.');
      return;
    }

    const payload = {
      label: form.label,
      fullName: trimmedName,
      phone: trimmedPhone,
      houseNo: trimmedHouse,
      street: trimmedStreet,
      landmark: form.landmark.trim() || undefined,
      city: trimmedCity,
      state: trimmedState,
      pincode: trimmedPin,
      isDefault: form.isDefault,
    };

    try {
      if (editingId) {
        updateAddress(editingId, payload);
        showNotice('Address updated!');
      } else {
        await createAddressMutation.mutateAsync(payload);
        showNotice('New delivery address added!');
      }
      setModalVisible(false);
    } catch {
      setFormError('Could not save address to server. Please try again.');
    }
  };

  const handleDelete = (address: DeliveryAddress) => {
    Alert.alert(
      'Delete Address',
      `Remove "${address.label}" address (${address.houseNo})?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteAddressMutation.mutateAsync(address.id);
              showNotice('Address deleted');
            } catch {
              Alert.alert('Error', 'Could not delete address.');
            }
          },
        },
      ]
    );
  };

  const handleSelectAddress = (id: string) => {
    setDefaultAddress(id);
    if (selectMode) {
      navigation.goBack();
    } else {
      showNotice('Default delivery address updated');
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
            Delivery Addresses
          </Text>
          <Text style={[styles.headerSub, { color: theme.colors.secondaryText }]}>
            {selectMode ? 'Choose address for delivery' : `${addresses.length} saved addresses`}
          </Text>
        </View>
        <Pressable
          style={[styles.addHeaderBtn, { backgroundColor: theme.colors.primary }]}
          onPress={openAddModal}
        >
          <Ionicons name="add" size={18} color="#FFFFFF" />
          <Text style={styles.addHeaderBtnText}>Add</Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {addresses.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={[styles.emptyIconCircle, { backgroundColor: theme.colors.surface }]}>
              <Ionicons name="location-outline" size={44} color={theme.colors.placeholder} />
            </View>
            <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>
              No Saved Addresses
            </Text>
            <Text style={[styles.emptySub, { color: theme.colors.secondaryText }]}>
              Add a delivery address for faster ShoeEase checkout.
            </Text>
            <Pressable
              style={[styles.emptyAddBtn, { backgroundColor: theme.colors.primary }]}
              onPress={openAddModal}
            >
              <Ionicons name="add" size={18} color="#FFFFFF" />
              <Text style={styles.emptyAddBtnText}>Add New Address</Text>
            </Pressable>
          </View>
        ) : (
          addresses.map((addr) => (
            <Pressable
              key={addr.id}
              style={[
                styles.addressCard,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: addr.isDefault ? theme.colors.primary : theme.colors.border,
                  borderWidth: addr.isDefault ? 1.5 : 1,
                },
              ]}
              onPress={() => handleSelectAddress(addr.id)}
            >
              <View style={styles.cardTopRow}>
                <View style={styles.labelGroup}>
                  <View style={styles.labelChip}>
                    <Ionicons
                      name={getLabelIcon(addr.label)}
                      size={14}
                      color={theme.colors.primary}
                    />
                    <Text style={[styles.labelChipText, { color: theme.colors.primary }]}>
                      {addr.label}
                    </Text>
                  </View>
                  {addr.isDefault && (
                    <View style={styles.defaultBadge}>
                      <Text style={styles.defaultBadgeText}>DEFAULT</Text>
                    </View>
                  )}
                </View>

                <Ionicons
                  name={addr.isDefault ? 'radio-button-on' : 'radio-button-off'}
                  size={22}
                  color={addr.isDefault ? theme.colors.primary : theme.colors.placeholder}
                />
              </View>

              <Text style={[styles.recipientName, { color: theme.colors.text }]}>
                {addr.fullName}
              </Text>
              <Text style={[styles.addressBody, { color: theme.colors.secondaryText }]}>
                {addr.houseNo}, {addr.street}
                {addr.landmark ? `\nLandmark: ${addr.landmark}` : ''}
                {`\n${addr.city}, ${addr.state} - ${addr.pincode}`}
              </Text>
              <Text style={[styles.phoneText, { color: theme.colors.text }]}>
                Phone: +91 {addr.phone}
              </Text>

              <View style={[styles.cardActions, { borderTopColor: theme.colors.border }]}>
                <Pressable style={styles.actionBtn} onPress={() => openEditModal(addr)}>
                  <Ionicons name="create-outline" size={16} color={theme.colors.primary} />
                  <Text style={[styles.actionBtnText, { color: theme.colors.primary }]}>
                    Edit
                  </Text>
                </Pressable>

                <View style={[styles.actionDivider, { backgroundColor: theme.colors.border }]} />

                <Pressable style={styles.actionBtn} onPress={() => handleDelete(addr)}>
                  <Ionicons name="trash-outline" size={16} color="#EF4444" />
                  <Text style={[styles.actionBtnText, { color: '#EF4444' }]}>Delete</Text>
                </Pressable>
              </View>
            </Pressable>
          ))
        )}

        <Pressable
          style={[
            styles.bottomAddCard,
            { borderColor: theme.colors.primary, backgroundColor: theme.colors.surface },
          ]}
          onPress={openAddModal}
        >
          <Ionicons name="add-circle-outline" size={22} color={theme.colors.primary} />
          <Text style={[styles.bottomAddText, { color: theme.colors.primary }]}>
            Add a New Delivery Address
          </Text>
        </Pressable>
      </ScrollView>

      {/* Add / Edit Address Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <View style={[styles.modalSheet, { backgroundColor: theme.colors.surface }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
                {editingId ? 'Edit Address' : 'Add New Address'}
              </Text>
              <Pressable onPress={() => setModalVisible(false)} hitSlop={8}>
                <Ionicons name="close-circle" size={26} color={theme.colors.placeholder} />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.formScroll}
            >
              <Text style={[styles.fieldLabel, { color: theme.colors.secondaryText }]}>
                Address Type
              </Text>
              <View style={styles.typeRow}>
                {ADDRESS_LABELS.map((lbl) => {
                  const selected = form.label === lbl;
                  return (
                    <Pressable
                      key={lbl}
                      style={[
                        styles.typePill,
                        {
                          backgroundColor: selected
                            ? theme.colors.primary
                            : theme.colors.background,
                          borderColor: selected
                            ? theme.colors.primary
                            : theme.colors.border,
                        },
                      ]}
                      onPress={() => setForm((prev) => ({ ...prev, label: lbl }))}
                    >
                      <Ionicons
                        name={getLabelIcon(lbl)}
                        size={15}
                        color={selected ? '#FFFFFF' : theme.colors.secondaryText}
                      />
                      <Text
                        style={[
                          styles.typePillText,
                          { color: selected ? '#FFFFFF' : theme.colors.text },
                        ]}
                      >
                        {lbl}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {formError && (
                <View style={styles.errorBanner}>
                  <Ionicons name="alert-circle" size={16} color="#B91C1C" />
                  <Text style={styles.errorText}>{formError}</Text>
                </View>
              )}

              <Text style={[styles.fieldLabel, { color: theme.colors.secondaryText }]}>
                Full Name *
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    color: theme.colors.text,
                    borderColor: theme.colors.border,
                    backgroundColor: theme.colors.background,
                  },
                ]}
                placeholder="e.g. Sagar Kumar"
                placeholderTextColor={theme.colors.placeholder}
                value={form.fullName}
                onChangeText={(text) => setForm((p) => ({ ...p, fullName: text }))}
              />

              <Text style={[styles.fieldLabel, { color: theme.colors.secondaryText }]}>
                Mobile Number *
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    color: theme.colors.text,
                    borderColor: theme.colors.border,
                    backgroundColor: theme.colors.background,
                  },
                ]}
                placeholder="10-digit mobile number"
                placeholderTextColor={theme.colors.placeholder}
                keyboardType="phone-pad"
                maxLength={10}
                value={form.phone}
                onChangeText={(text) => setForm((p) => ({ ...p, phone: text }))}
              />

              <Text style={[styles.fieldLabel, { color: theme.colors.secondaryText }]}>
                Flat / House No. / Building *
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    color: theme.colors.text,
                    borderColor: theme.colors.border,
                    backgroundColor: theme.colors.background,
                  },
                ]}
                placeholder="e.g. 42, Flat 3B, Maple Residency"
                placeholderTextColor={theme.colors.placeholder}
                value={form.houseNo}
                onChangeText={(text) => setForm((p) => ({ ...p, houseNo: text }))}
              />

              <Text style={[styles.fieldLabel, { color: theme.colors.secondaryText }]}>
                Area / Street / Colony *
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    color: theme.colors.text,
                    borderColor: theme.colors.border,
                    backgroundColor: theme.colors.background,
                  },
                ]}
                placeholder="e.g. Park Avenue, Koramangala"
                placeholderTextColor={theme.colors.placeholder}
                value={form.street}
                onChangeText={(text) => setForm((p) => ({ ...p, street: text }))}
              />

              <Text style={[styles.fieldLabel, { color: theme.colors.secondaryText }]}>
                Landmark (Optional)
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    color: theme.colors.text,
                    borderColor: theme.colors.border,
                    backgroundColor: theme.colors.background,
                  },
                ]}
                placeholder="e.g. Near Metro Station"
                placeholderTextColor={theme.colors.placeholder}
                value={form.landmark}
                onChangeText={(text) => setForm((p) => ({ ...p, landmark: text }))}
              />

              <View style={styles.rowInputs}>
                <View style={styles.halfInputCol}>
                  <Text style={[styles.fieldLabel, { color: theme.colors.secondaryText }]}>
                    City *
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        color: theme.colors.text,
                        borderColor: theme.colors.border,
                        backgroundColor: theme.colors.background,
                      },
                    ]}
                    placeholder="Bengaluru"
                    placeholderTextColor={theme.colors.placeholder}
                    value={form.city}
                    onChangeText={(text) => setForm((p) => ({ ...p, city: text }))}
                  />
                </View>

                <View style={styles.halfInputCol}>
                  <Text style={[styles.fieldLabel, { color: theme.colors.secondaryText }]}>
                    Pincode *
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        color: theme.colors.text,
                        borderColor: theme.colors.border,
                        backgroundColor: theme.colors.background,
                      },
                    ]}
                    placeholder="560034"
                    placeholderTextColor={theme.colors.placeholder}
                    keyboardType="number-pad"
                    maxLength={6}
                    value={form.pincode}
                    onChangeText={(text) => setForm((p) => ({ ...p, pincode: text }))}
                  />
                </View>
              </View>

              <Text style={[styles.fieldLabel, { color: theme.colors.secondaryText }]}>
                State *
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    color: theme.colors.text,
                    borderColor: theme.colors.border,
                    backgroundColor: theme.colors.background,
                  },
                ]}
                placeholder="Karnataka"
                placeholderTextColor={theme.colors.placeholder}
                value={form.state}
                onChangeText={(text) => setForm((p) => ({ ...p, state: text }))}
              />

              <View style={styles.switchRow}>
                <Text style={[styles.switchLabel, { color: theme.colors.text }]}>
                  Make this my default address
                </Text>
                <Switch
                  value={form.isDefault}
                  onValueChange={(val) => setForm((p) => ({ ...p, isDefault: val }))}
                  trackColor={{ false: '#CBD5E1', true: '#93C5FD' }}
                  thumbColor={form.isDefault ? theme.colors.primary : '#F8FAFC'}
                />
              </View>

              <Pressable
                style={[styles.saveBtn, { backgroundColor: theme.colors.primary }]}
                onPress={handleSave}
              >
                <Text style={styles.saveBtnText}>
                  {editingId ? 'Save Changes' : 'Save Address'}
                </Text>
              </Pressable>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
  addHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  addHeaderBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  scrollContent: { padding: 16, paddingBottom: 36, gap: 14 },
  addressCard: {
    borderRadius: 16,
    padding: 16,
    gap: 6,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  labelGroup: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  labelChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  labelChipText: { fontSize: 12, fontWeight: '700' },
  defaultBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  defaultBadgeText: { fontSize: 10, fontWeight: '800', color: '#15803D' },
  recipientName: { fontSize: 16, fontWeight: '700' },
  addressBody: { fontSize: 13, lineHeight: 20 },
  phoneText: { fontSize: 13, fontWeight: '600', marginTop: 2 },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    marginTop: 10,
    paddingTop: 10,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  actionBtnText: { fontSize: 13, fontWeight: '700' },
  actionDivider: { width: 1, height: 18 },
  bottomAddCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: 14,
    borderWidth: 1.5,
    borderStyle: 'dashed',
  },
  bottomAddText: { fontSize: 14, fontWeight: '700' },
  emptyState: { alignItems: 'center', paddingVertical: 56, gap: 10 },
  emptyIconCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyTitle: { fontSize: 18, fontWeight: '700' },
  emptySub: { fontSize: 14, textAlign: 'center', paddingHorizontal: 24 },
  emptyAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 6,
  },
  emptyAddBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '88%',
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: { fontSize: 19, fontWeight: '700' },
  formScroll: { paddingBottom: 24 },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 10,
    marginBottom: 6,
  },
  typeRow: { flexDirection: 'row', gap: 8, marginBottom: 4 },
  typePill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
  },
  typePillText: { fontSize: 13, fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
  },
  rowInputs: { flexDirection: 'row', gap: 10 },
  halfInputCol: { flex: 1 },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 8,
  },
  switchLabel: { fontSize: 14, fontWeight: '600' },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEE2E2',
    padding: 10,
    borderRadius: 10,
    marginTop: 8,
  },
  errorText: { color: '#B91C1C', fontSize: 13, fontWeight: '600', flex: 1 },
  saveBtn: {
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 14,
  },
  saveBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});
