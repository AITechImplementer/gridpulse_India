import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  useAdminControllerGetUsers, useAdminControllerGetHealth,
  useAdminControllerTriggerRetrain,
  useAdminControllerDeactivateUser, useAdminControllerActivateUser,
} from '@/src/api/generated/api';
import { colors } from '@/src/theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { GradientButton } from '@/src/components/GradientButton';
import { useQueryClient } from '@tanstack/react-query';
import type { AdminUserDto } from '@/src/api/generated/schemas';

export default function AdminScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const { data: usersData, isLoading: usersLoading } = useAdminControllerGetUsers({ search: search || undefined });
  const { data: health } = useAdminControllerGetHealth();
  const retrainMutation = useAdminControllerTriggerRetrain();
  const deactivateMutation = useAdminControllerDeactivateUser();
  const activateMutation = useAdminControllerActivateUser();

  const handleToggleUser = async (userId: string, isActive: boolean) => {
    if (isActive) {
      await deactivateMutation.mutateAsync({ id: userId });
    } else {
      await activateMutation.mutateAsync({ id: userId });
    }
    queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
  };

  const handleRetrain = async () => {
    await retrainMutation.mutateAsync();
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}><Ionicons name="arrow-back" size={24} color={colors.textPrimary} /></Pressable>
        <Text style={styles.headerTitle}>Admin Panel</Text>
        <Pressable onPress={() => router.push('/admin/audit-logs')}>
          <Ionicons name="document-text-outline" size={24} color={colors.textSecondary} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Health */}
        <View style={styles.healthCard}>
          <Text style={styles.sectionTitle}>System Health</Text>
          <Text style={styles.healthUptime}>Uptime: {health?.apiUptime ?? '...'}</Text>
          {(health?.dataSources ?? []).map((ds, i) => (
            <View key={i} style={styles.healthRow}>
              <View style={[styles.healthDot, { backgroundColor: ds?.status === 'connected' || ds?.status === 'configured' ? colors.primary : colors.warning }]} />
              <Text style={styles.healthName}>{ds?.name ?? ''}</Text>
              <Text style={styles.healthStatus}>{ds?.status ?? 'unknown'}</Text>
            </View>
          ))}
        </View>

        {/* Retrain */}
        <GradientButton
          title={retrainMutation.isPending ? 'Triggering...' : 'Trigger ML Retraining'}
          onPress={handleRetrain}
          loading={retrainMutation.isPending}
          style={styles.retrainBtn}
        />
        {retrainMutation.data ? (
          <Text style={styles.retrainResult}>{retrainMutation.data?.message}</Text>
        ) : null}

        {/* Users */}
        <Text style={[styles.sectionTitle, { marginTop: 24 }]}>User Management</Text>
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Search users..."
          placeholderTextColor={colors.textMuted}
        />

        {usersLoading ? <ActivityIndicator color={colors.primary} style={{ marginTop: 16 }} /> : null}
        {(usersData?.items ?? []).map((user: AdminUserDto) => (
          <View key={user?.id} style={styles.userCard}>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{user?.name ?? ''}</Text>
              <Text style={styles.userEmail}>{user?.email ?? ''}</Text>
              <View style={styles.userMeta}>
                <View style={[styles.roleBadge, user?.role === 'admin' ? styles.adminBadge : null]}>
                  <Text style={styles.roleBadgeText}>{user?.role ?? ''}</Text>
                </View>
                <Text style={styles.userCount}>{user?.vehicleCount ?? 0} vehicles • {user?.scheduleCount ?? 0} schedules</Text>
              </View>
            </View>
            <Pressable
              style={[styles.toggleBtn, { backgroundColor: user?.isActive ? colors.danger + '20' : colors.primary + '20' }]}
              onPress={() => handleToggleUser(user?.id ?? '', user?.isActive ?? true)}
            >
              <Text style={[styles.toggleBtnText, { color: user?.isActive ? colors.danger : colors.primary }]}>
                {user?.isActive ? 'Deactivate' : 'Activate'}
              </Text>
            </Pressable>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12 },
  headerTitle: { color: colors.textPrimary, fontSize: 18, fontWeight: '700' },
  scrollContent: { padding: 16, paddingBottom: 40 },
  healthCard: { backgroundColor: colors.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: colors.border },
  sectionTitle: { color: colors.textPrimary, fontSize: 18, fontWeight: '700', marginBottom: 12 },
  healthUptime: { color: colors.primary, fontSize: 14, fontWeight: '600', marginBottom: 12 },
  healthRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 },
  healthDot: { width: 8, height: 8, borderRadius: 4 },
  healthName: { color: colors.textPrimary, fontSize: 14, flex: 1 },
  healthStatus: { color: colors.textSecondary, fontSize: 12 },
  retrainBtn: { marginTop: 16 },
  retrainResult: { color: colors.textSecondary, fontSize: 13, marginTop: 8, textAlign: 'center' },
  searchInput: {
    backgroundColor: colors.card, borderRadius: 10, padding: 12,
    color: colors.textPrimary, fontSize: 14, borderWidth: 1, borderColor: colors.border,
  },
  userCard: {
    backgroundColor: colors.card, borderRadius: 12, padding: 14, marginTop: 8,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderWidth: 1, borderColor: colors.border,
  },
  userInfo: { flex: 1 },
  userName: { color: colors.textPrimary, fontSize: 14, fontWeight: '700' },
  userEmail: { color: colors.textSecondary, fontSize: 12 },
  userMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  roleBadge: { backgroundColor: colors.elevated, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  adminBadge: { backgroundColor: colors.primary + '30' },
  roleBadgeText: { color: colors.textSecondary, fontSize: 10, fontWeight: '700' },
  userCount: { color: colors.textMuted, fontSize: 10 },
  toggleBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  toggleBtnText: { fontSize: 12, fontWeight: '700' },
});
