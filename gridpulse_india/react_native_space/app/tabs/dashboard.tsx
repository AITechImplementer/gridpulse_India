import React from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/src/context/AuthContext';
import { LoginPrompt } from '@/src/components/LoginPrompt';
import { colors } from '@/src/theme/colors';
import { useDashboardControllerGetSavings, useDashboardControllerGetSessions } from '@/src/api/generated/api';
import { Ionicons } from '@expo/vector-icons';
import type { SessionItemDto } from '@/src/api/generated/schemas';

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const { isAuthenticated } = useAuth();
  const { data: savings } = useDashboardControllerGetSavings({ query: { enabled: isAuthenticated } });
  const { data: sessionsData } = useDashboardControllerGetSessions({}, { query: { enabled: isAuthenticated } });

  if (!isAuthenticated) return <LoginPrompt />;

  const sessions = sessionsData?.items ?? [];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Text style={styles.title}>Your Impact</Text>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Summary cards */}
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, styles.statCardGreen]}>
            <Ionicons name="leaf" size={24} color={colors.primary} />
            <Text style={styles.statValue}>{Math.round(savings?.totalCarbonSavedGrams ?? 0)}</Text>
            <Text style={styles.statLabel}>g CO₂ Saved</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="flash" size={24} color={colors.accent} />
            <Text style={styles.statValue}>{savings?.totalSessions ?? 0}</Text>
            <Text style={styles.statLabel}>Sessions</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="battery-charging" size={24} color={colors.solar} />
            <Text style={styles.statValue}>{(savings?.totalEnergyKwh ?? 0).toFixed(1)}</Text>
            <Text style={styles.statLabel}>kWh Delivered</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="analytics" size={24} color={colors.hydro} />
            <Text style={styles.statValue}>{Math.round(savings?.averageSavingsPerSession ?? 0)}</Text>
            <Text style={styles.statLabel}>Avg Savings/Session</Text>
          </View>
        </View>

        {/* Sessions list */}
        <Text style={styles.sectionTitle}>Charging Sessions</Text>
        {sessions.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="flash-outline" size={48} color={colors.textMuted} />
            <Text style={styles.emptyTitle}>No sessions yet</Text>
            <Text style={styles.emptySubtitle}>Complete your first smart charge to see your impact here</Text>
          </View>
        ) : (
          sessions.map((session: SessionItemDto) => (
            <View key={session?.id} style={styles.sessionCard}>
              <View style={styles.sessionHeader}>
                <Text style={styles.sessionVehicle}>{session?.vehicleName ?? 'Unknown Vehicle'}</Text>
                <View style={styles.regionBadge}>
                  <Text style={styles.regionBadgeText}>{session?.regionCode ?? ''}</Text>
                </View>
              </View>
              <View style={styles.sessionStats}>
                <View style={styles.sessionStat}>
                  <Text style={styles.sessionStatValue}>{(session?.energyDeliveredKwh ?? 0).toFixed(1)} kWh</Text>
                  <Text style={styles.sessionStatLabel}>Energy</Text>
                </View>
                <View style={styles.sessionStat}>
                  <Text style={[styles.sessionStatValue, { color: colors.primary }]}>{Math.round(session?.carbonSavedGrams ?? 0)} g</Text>
                  <Text style={styles.sessionStatLabel}>CO₂ Saved</Text>
                </View>
              </View>
              <Text style={styles.sessionDate}>
                {formatDateRange(session?.startTime, session?.endTime)}
              </Text>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

function formatDateRange(start?: string, end?: string): string {
  try {
    if (!start || !end) return '';
    const s = new Date(start);
    const e = new Date(end);
    return `${s.toLocaleDateString()} ${s.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} – ${e.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  } catch { return ''; }
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  title: { color: colors.white, fontSize: 24, fontWeight: '800', paddingHorizontal: 20, paddingTop: 16 },
  scrollContent: { padding: 16, paddingBottom: 40 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 16 },
  statCard: {
    backgroundColor: colors.card, borderRadius: 16, padding: 16,
    width: '47%', alignItems: 'center', gap: 4,
    borderWidth: 1, borderColor: colors.border,
  },
  statCardGreen: { borderColor: colors.primary },
  statValue: { color: colors.textPrimary, fontSize: 24, fontWeight: '800' },
  statLabel: { color: colors.textSecondary, fontSize: 12 },
  sectionTitle: { color: colors.textPrimary, fontSize: 18, fontWeight: '700', marginTop: 24, marginBottom: 12 },
  emptyCard: {
    backgroundColor: colors.card, borderRadius: 16, padding: 32,
    alignItems: 'center', gap: 8, borderWidth: 1, borderColor: colors.border,
  },
  emptyTitle: { color: colors.textPrimary, fontSize: 16, fontWeight: '700' },
  emptySubtitle: { color: colors.textSecondary, fontSize: 13, textAlign: 'center' },
  sessionCard: {
    backgroundColor: colors.card, borderRadius: 12, padding: 16,
    marginBottom: 8, borderWidth: 1, borderColor: colors.border,
  },
  sessionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sessionVehicle: { color: colors.textPrimary, fontSize: 15, fontWeight: '700' },
  regionBadge: { backgroundColor: colors.elevated, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  regionBadgeText: { color: colors.textSecondary, fontSize: 11, fontWeight: '700' },
  sessionStats: { flexDirection: 'row', gap: 24, marginTop: 8 },
  sessionStat: {},
  sessionStatValue: { color: colors.textPrimary, fontSize: 16, fontWeight: '700' },
  sessionStatLabel: { color: colors.textMuted, fontSize: 11 },
  sessionDate: { color: colors.textMuted, fontSize: 12, marginTop: 8 },
});
