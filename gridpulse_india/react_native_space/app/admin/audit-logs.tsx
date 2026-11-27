import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAdminControllerGetAuditLogs } from '@/src/api/generated/api';
import { colors } from '@/src/theme/colors';
import { Ionicons } from '@expo/vector-icons';
import type { AuditLogItemDto } from '@/src/api/generated/schemas';

export default function AuditLogsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data, isLoading } = useAdminControllerGetAuditLogs({});

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}><Ionicons name="arrow-back" size={24} color={colors.textPrimary} /></Pressable>
        <Text style={styles.headerTitle}>Audit Logs</Text>
        <View style={{ width: 24 }} />
      </View>

      {isLoading ? <ActivityIndicator color={colors.primary} style={{ marginTop: 32 }} /> : null}

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {(data?.items ?? []).map((log: AuditLogItemDto) => (
          <View key={log?.id} style={styles.logCard}>
            <View style={styles.logHeader}>
              <Text style={styles.logAction}>{log?.action ?? ''}</Text>
              <Text style={styles.logDate}>{log?.createdAt ? new Date(log.createdAt).toLocaleString() : ''}</Text>
            </View>
            <Text style={styles.logAdmin}>By: {log?.adminUserName ?? 'System'}</Text>
            <Text style={styles.logTarget}>{log?.targetType ?? ''}: {log?.targetId ?? ''}</Text>
          </View>
        ))}
        {(data?.items ?? []).length === 0 && !isLoading ? (
          <Text style={styles.emptyText}>No audit logs yet</Text>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12 },
  headerTitle: { color: colors.textPrimary, fontSize: 18, fontWeight: '700' },
  scrollContent: { padding: 16, paddingBottom: 40 },
  logCard: {
    backgroundColor: colors.card, borderRadius: 12, padding: 14, marginBottom: 8,
    borderWidth: 1, borderColor: colors.border,
  },
  logHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  logAction: { color: colors.primary, fontSize: 14, fontWeight: '700' },
  logDate: { color: colors.textMuted, fontSize: 11 },
  logAdmin: { color: colors.textSecondary, fontSize: 12, marginTop: 4 },
  logTarget: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  emptyText: { color: colors.textMuted, textAlign: 'center', marginTop: 32 },
});
