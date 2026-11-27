import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Alert, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '@/src/context/AuthContext';
import { LoginPrompt } from '@/src/components/LoginPrompt';
import { colors } from '@/src/theme/colors';
import { useVehiclesControllerList, useVehiclesControllerRemove } from '@/src/api/generated/api';
import { Ionicons } from '@expo/vector-icons';
import { useQueryClient } from '@tanstack/react-query';
import type { VehicleResponseDto } from '@/src/api/generated/schemas';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();
  const { data: vehiclesData, refetch } = useVehiclesControllerList({ query: { enabled: isAuthenticated } });
  const deleteMutation = useVehiclesControllerRemove();
  const queryClient = useQueryClient();

  if (!isAuthenticated) return <LoginPrompt />;

  const vehicles = vehiclesData?.vehicles ?? [];

  const handleDelete = async (id: string, name: string) => {
    const doDelete = async () => {
      try {
        await deleteMutation.mutateAsync({ id });
        queryClient.invalidateQueries({ queryKey: ['/api/vehicles'] });
      } catch { /* ignore */ }
    };
    if (Platform.OS === 'web') {
      if (confirm(`Delete ${name}?`)) await doDelete();
    } else {
      Alert.alert('Delete Vehicle', `Are you sure you want to delete ${name}?`, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: doDelete },
      ]);
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  const initials = (user?.name ?? 'U').split(' ').map(n => n?.[0] ?? '').join('').toUpperCase().slice(0, 2);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* User info */}
        <View style={styles.userCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.userName}>{user?.name ?? 'User'}</Text>
          <Text style={styles.userEmail}>{user?.email ?? ''}</Text>
          <Text style={styles.memberSince}>
            Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : ''}
          </Text>
          {user?.role === 'admin' ? (
            <View style={styles.adminBadge}><Text style={styles.adminBadgeText}>Admin</Text></View>
          ) : null}
        </View>

        {/* Vehicles */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>My Vehicles</Text>
          <Pressable onPress={() => router.push('/vehicle/add')} style={styles.addBtn}>
            <Ionicons name="add-circle" size={24} color={colors.primary} />
            <Text style={styles.addBtnText}>Add</Text>
          </Pressable>
        </View>

        {vehicles.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="car-outline" size={40} color={colors.textMuted} />
            <Text style={styles.emptyText}>No vehicles added yet</Text>
          </View>
        ) : (
          vehicles.map((v: VehicleResponseDto) => (
            <View key={v?.id} style={styles.vehicleCard}>
              <Pressable style={styles.vehicleInfo} onPress={() => router.push(`/vehicle/${v?.id}`)}>
                <Ionicons name="car" size={24} color={colors.primary} />
                <View style={styles.vehicleDetails}>
                  <Text style={styles.vehicleName}>{v?.make} {v?.model}</Text>
                  <Text style={styles.vehicleSpecs}>{v?.batteryCapacityKwh} kWh • {v?.maxChargeRateKw} kW</Text>
                </View>
              </Pressable>
              <Pressable onPress={() => handleDelete(v?.id ?? '', `${v?.make} ${v?.model}`)}
                accessibilityLabel="Delete vehicle">
                <Ionicons name="trash-outline" size={20} color={colors.danger} />
              </Pressable>
            </View>
          ))
        )}

        {/* Admin link */}
        {user?.role === 'admin' ? (
          <Pressable style={styles.adminCard} onPress={() => router.push('/admin')}>
            <Ionicons name="shield-checkmark" size={24} color={colors.primary} />
            <Text style={styles.adminCardText}>Admin Panel</Text>
            <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
          </Pressable>
        ) : null}

        {/* Logout */}
        <Pressable style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Log Out</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollContent: { padding: 16, paddingBottom: 40 },
  userCard: {
    backgroundColor: colors.card, borderRadius: 16, padding: 24,
    alignItems: 'center', borderWidth: 1, borderColor: colors.border,
  },
  avatar: {
    width: 64, height: 64, borderRadius: 32, backgroundColor: colors.primary,
    justifyContent: 'center', alignItems: 'center',
  },
  avatarText: { color: colors.white, fontSize: 24, fontWeight: '800' },
  userName: { color: colors.textPrimary, fontSize: 20, fontWeight: '700', marginTop: 12 },
  userEmail: { color: colors.textSecondary, fontSize: 14, marginTop: 2 },
  memberSince: { color: colors.textMuted, fontSize: 12, marginTop: 4 },
  adminBadge: { marginTop: 8, backgroundColor: colors.primary, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  adminBadgeText: { color: colors.white, fontSize: 12, fontWeight: '700' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, marginBottom: 12 },
  sectionTitle: { color: colors.textPrimary, fontSize: 18, fontWeight: '700' },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  addBtnText: { color: colors.primary, fontSize: 14, fontWeight: '600' },
  emptyCard: {
    backgroundColor: colors.card, borderRadius: 12, padding: 32,
    alignItems: 'center', gap: 8, borderWidth: 1, borderColor: colors.border,
  },
  emptyText: { color: colors.textMuted, fontSize: 14 },
  vehicleCard: {
    backgroundColor: colors.card, borderRadius: 12, padding: 16,
    marginBottom: 8, flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', borderWidth: 1, borderColor: colors.border,
  },
  vehicleInfo: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  vehicleDetails: { flex: 1 },
  vehicleName: { color: colors.textPrimary, fontSize: 15, fontWeight: '700' },
  vehicleSpecs: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  adminCard: {
    backgroundColor: colors.card, borderRadius: 12, padding: 16, marginTop: 24,
    flexDirection: 'row', alignItems: 'center', gap: 12,
    borderWidth: 1, borderColor: colors.border,
  },
  adminCardText: { color: colors.textPrimary, fontSize: 15, fontWeight: '600', flex: 1 },
  logoutBtn: { marginTop: 24, alignItems: 'center', paddingVertical: 16 },
  logoutText: { color: colors.danger, fontSize: 16, fontWeight: '700' },
});
