import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useShopStore } from '../../../../store/useShopStore';
import { useAuthStore } from '../../../../store/useAuthStore';
import { secureStorage } from '../../../../core/storage/secure_storage';
import { useCurrentUserQuery } from '../../../../features/auth/presentation/hooks/useCurrentUserQuery';
import { useNavigation, CommonActions } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import { CART_QUERY_KEY, useCartQuery } from '../../../../features/cart/presentation/hooks/useCartQuery';
import { WISHLIST_QUERY_KEY, useWishlistQuery } from '../../../../features/wishlist/presentation/hooks/useWishlistQuery';

export default function ProfileScreen() {
  const { user, orders, logout } = useShopStore();
  const { data: cart } = useCartQuery();
  const { data: wishlist = [] } = useWishlistQuery();
  const cartCount = cart?.summary.itemCount ?? 0;
  const queryClient = useQueryClient();
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const { refetch: fetchCurrentUser, isFetching: isFetchingProfile } =
    useCurrentUserQuery(false);
  const navigation = useNavigation<any>();

  const handleTestProtectedApi = async () => {
    const result = await fetchCurrentUser();
    if (result.isSuccess && result.data) {
      Alert.alert(
        'Protected API Success (/auth/me)',
        `Name: ${result.data.fullName}\nEmail: ${result.data.email}\nID: ${result.data.id ?? 'N/A'}`
      );
    } else if (result.isError) {
      const err = result.error as {
        response?: { data?: { message?: string }; status?: number };
        message?: string;
      };
      Alert.alert(
        'Protected API Failed',
        err?.response?.data?.message ?? err?.message ?? 'Unauthorized'
      );
    }
  };

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to log out of ShoeEase?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await secureStorage.clearTokens();
          clearAuth();
          logout();
          await Promise.all([
            queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY }),
            queryClient.invalidateQueries({ queryKey: WISHLIST_QUERY_KEY }),
          ]);
          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: 'Login' }],
            })
          );
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Profile</Text>
        <Pressable
          style={styles.settingsBtn}
          onPress={() =>
            Alert.alert('Settings', 'Account settings and preferences')
          }
        >
          <Ionicons name="settings-outline" size={22} color="#0F172A" />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
       
        <View style={styles.profileCard}>
          <View style={styles.avatarWrapper}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={40} color="#2563EB" />
            </View>
            <View style={styles.editBadge}>
              <Ionicons name="camera" size={14} color="#FFFFFF" />
            </View>
          </View>

          <Text style={styles.userName}>{user.fullName || 'ShoeEase Member'}</Text>
          <Text style={styles.userEmail}>{user.email}</Text>

          <View style={styles.vipBadge}>
            <Ionicons name="shield-checkmark" size={14} color="#2563EB" />
            <Text style={styles.vipBadgeText}>Verified ShoeEase VIP</Text>
          </View>
        </View>

       
        <View style={styles.statsRow}>
          <Pressable
            style={styles.statCard}
            onPress={() => navigation.navigate('Wishlist')}
          >
            <Ionicons name="heart-outline" size={24} color="#EF4444" />
            <Text style={styles.statValue}>{wishlist.length}</Text>
            <Text style={styles.statLabel}>Wishlist</Text>
          </Pressable>

          <Pressable
            style={styles.statCard}
            onPress={() => navigation.navigate('Cart')}
          >
            <Ionicons name="cart-outline" size={24} color="#2563EB" />
            <Text style={styles.statValue}>{cartCount}</Text>
            <Text style={styles.statLabel}>Cart</Text>
          </Pressable>

          <Pressable
            style={styles.statCard}
            onPress={() => navigation.navigate('OrderHistory')}
          >
            <Ionicons name="bag-check-outline" size={24} color="#10B981" />
            <Text style={styles.statValue}>{orders.length}</Text>
            <Text style={styles.statLabel}>Orders</Text>
          </Pressable>
        </View>

      
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Account Details</Text>

          <View style={styles.detailRow}>
            <Ionicons name="call-outline" size={20} color="#64748B" />
            <View style={styles.detailTextContainer}>
              <Text style={styles.detailLabel}>Phone Number</Text>
              <Text style={styles.detailValue}>
                {user.countryCode} {user.phone}
              </Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="male-female-outline" size={20} color="#64748B" />
            <View style={styles.detailTextContainer}>
              <Text style={styles.detailLabel}>Gender</Text>
              <Text style={styles.detailValue}>{user.gender || 'Not specified'}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="calendar-outline" size={20} color="#64748B" />
            <View style={styles.detailTextContainer}>
              <Text style={styles.detailLabel}>Date of Birth</Text>
              <Text style={styles.detailValue}>
                {user.dateOfBirth || 'Not specified'}
              </Text>
            </View>
          </View>
        </View>

       
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Preferences & Orders</Text>

          {[
            {
              title: 'Order History & Tracking',
              icon: 'receipt-outline',
              action: () => navigation.navigate('OrderHistory'),
            },
            {
              title: 'Delivery Addresses',
              icon: 'location-outline',
              action: () => navigation.navigate('DeliveryAddresses'),
            },
            {
              title: 'Payment Methods & UPI',
              icon: 'card-outline',
              action: () => navigation.navigate('PaymentMethods'),
            },
            {
              title: 'Notifications & Alerts',
              icon: 'notifications-outline',
              action: () =>
                Alert.alert('Notifications', 'Push notifications enabled.'),
            },
            {
              title: 'Shoe Size Preferences',
              icon: 'footsteps-outline',
              action: () =>
                Alert.alert(
                  'Size Preferences',
                  'Default Shoe Size: UK 9 / Men'
                ),
            },
            {
              title: isFetchingProfile
                ? 'Testing Protected API...'
                : 'Test Protected API (/auth/me)',
              icon: 'shield-checkmark-outline',
              action: handleTestProtectedApi,
            },
          ].map((item, index) => (
            <Pressable
              key={index}
              style={styles.menuItem}
              onPress={item.action}
            >
              <View style={styles.menuItemLeft}>
                <Ionicons name={item.icon as any} size={22} color="#0F172A" />
                <Text style={styles.menuItemText}>{item.title}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
            </Pressable>
          ))}
        </View>
 
        <Pressable style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#EF4444" />
          <Text style={styles.logoutBtnText}>Sign Out</Text>
        </Pressable>
      </ScrollView>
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
  settingsBtn: {
    padding: 6,
  },
  scrollContainer: {
    padding: 16,
    paddingBottom: 40,
    gap: 16,
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 12,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#DBEAFE',
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  userEmail: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 2,
  },
  vipBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 12,
  },
  vipBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2563EB',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
    marginTop: 2,
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 14,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  detailTextContainer: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    color: '#64748B',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    marginTop: 2,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuItemText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FEE2E2',
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 8,
  },
  logoutBtnText: {
    color: '#EF4444',
    fontSize: 15,
    fontWeight: '700',
  },
});
