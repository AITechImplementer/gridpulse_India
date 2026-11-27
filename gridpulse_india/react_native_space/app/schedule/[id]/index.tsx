import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSchedulesControllerGetById, useSchedulesControllerCancel, useSchedulesControllerComplete } from '@/src/api/generated/api';
import { colors, intensityColor } from '@/src/theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { GradientButton } from '@/src/components/GradientButton';
import { useQueryClient } from '@tanstack/react-query';
import type { ScheduleIntervalDto } from '@/src/api/generated/schemas';

const STATUS_COLORS: Record<string, string> = {
  pending: colors.warning, active: colors.primary,
  completed: colors.primary, cancelled: colors.textMuted,
};

export default function ScheduleDetailScreen() {
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data: schedule, isLoading } = useSchedulesControllerGetById(id, { query: { enabled: !!id } });
  const cancelMutation = useSchedulesControllerCancel();
  const completeMutation = useSchedulesControllerComplete();
  const queryClient = useQueryClient();

  if (isLoading) return <View style={styles.center}><ActivityIndicator color={colors.primary} size="large" /></View>;
  if (!schedule) return <View style={styles.center}><Text style={styles.notFound}>Schedule not found</Text></View>;

  const handleCancel = async () => {
    await cancelMutation.mutateAsync({ id });
    queryClient.invalidateQueries({ queryKey: ['/api/schedules'] });
  };

  const handleComplete = async () => {
    await completeMutation.mutateAsync({ id });
    queryClient.invalidateQueries({ queryKey: ['/api/schedules'] });
    queryClient.invalidateQueries({ queryKey: ['/api/dashboard'] });
  };

  const intervals = (schedule?.intervals ?? []) as ScheduleIntervalDto[];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}><Ionicons name="arrow-back" size={24} color={colors.textPrimary} /></Pressable>
        <Text style={styles.headerTitle}>Schedule Detail</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Status */}
        <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[schedule?.status ?? 'pending'] + '20' }]}>
          <View style={[styles.statusDot, { backgroundColor: STATUS_COLORS[schedule?.status ?? 'pending'] }]} />
          <Text style={[styles.statusText, { color: STATUS_COLORS[schedule?.status ?? 'pending'] }]}>
            {(schedule?.status ?? 'pending').charAt(0).toUpperCase() + (schedule?.status ?? 'pending').slice(1)}
          </Text>
        </View>

        {/* Vehicle & Region */}
        <View style={styles.infoRow}>
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Vehicle</Text>
            <Text style={styles.infoValue}>{schedule?.vehicleName ?? 'Unknown'}</Text>
          </View>
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Region</Text>
            <Text style={styles.infoValue}>{schedule?.regionCode ?? ''}</Text>
          </View>
        </View>

        {/* SoC */}
        <View style={styles.socCard}>
          <Text style={styles.infoLabel}>Battery Level</Text>
          <View style={styles.socBar}>
            <View style={[styles.socFill, { width: `${schedule?.currentSoc ?? 0}%` }]} />
            <View style={[styles.socTarget, { width: `${(schedule?.targetSoc ?? 0) - (schedule?.currentSoc ?? 0)}%`, backgroundColor: colors.primary + '60' }]} />
          </View>
          <Text style={styles.socText}>{schedule?.currentSoc ?? 0}% → {schedule?.targetSoc ?? 0}%</Text>
        </View>

        {/* Carbon saved */}
        <View style={[styles.savingsCard, { borderColor: colors.primary }]}>
          <Text style={styles.savingsLabel}>Carbon Saved</Text>
          <Text style={styles.savingsValue}>{Math.round(schedule?.carbonSavedGrams ?? 0)} g CO₂</Text>
          <Text style={styles.savingsCompare}>vs {Math.round(schedule?.immediateChargingCarbonGrams ?? 0)} g immediate</Text>
        </View>

        {/* Timeline */}
        <Text style={styles.timelineTitle}>Charging Windows</Text>
        {intervals.map((interval, i) => (
          <View key={i} style={[styles.timelineItem, { borderLeftColor: intensityColor(interval?.intensityGco2Kwh ?? 0) }]}>
            <View style={styles.timelineDot} />
            <View style={styles.timelineContent}>
              <Text style={styles.timelineTime}>
                {formatTimeStr(interval?.start)} – {formatTimeStr(interval?.end)}
              </Text>
              <Text style={styles.timelineDetail}>
                {(interval?.estimatedKwh ?? 0).toFixed(1)} kWh • {Math.round(interval?.estimatedCarbonGrams ?? 0)} g CO₂
              </Text>
            </View>
          </View>
        ))}

        {/* Actions */}
        {(schedule?.status === 'pending' || schedule?.status === 'active') ? (
          <View style={styles.actions}>
            {schedule?.status === 'active' ? (
              <GradientButton title="Mark Complete" onPress={handleComplete} loading={completeMutation.isPending} />
            ) : null}
            <Pressable style={styles.cancelBtn} onPress={handleCancel} disabled={cancelMutation.isPending}>
              <Text style={styles.cancelBtnText}>{cancelMutation.isPending ? 'Cancelling...' : 'Cancel Schedule'}</Text>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

function formatTimeStr(isoStr?: string): string {
  if (!isoStr) return '';
  try { return new Date(isoStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); } catch { return ''; }
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12 },
  headerTitle: { color: colors.textPrimary, fontSize: 18, fontWeight: '700' },
  scrollContent: { padding: 16, paddingBottom: 40 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: 14, fontWeight: '700' },
  infoRow: { flexDirection: 'row', gap: 12, marginTop: 16 },
  infoCard: { flex: 1, backgroundColor: colors.card, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: colors.border },
  infoLabel: { color: colors.textSecondary, fontSize: 12, fontWeight: '600' },
  infoValue: { color: colors.textPrimary, fontSize: 16, fontWeight: '700', marginTop: 4 },
  socCard: { backgroundColor: colors.card, borderRadius: 12, padding: 14, marginTop: 12, borderWidth: 1, borderColor: colors.border },
  socBar: { flexDirection: 'row', height: 8, backgroundColor: colors.elevated, borderRadius: 4, marginTop: 8, overflow: 'hidden' },
  socFill: { backgroundColor: colors.warning, height: '100%' },
  socTarget: { height: '100%' },
  socText: { color: colors.textPrimary, fontSize: 14, fontWeight: '700', marginTop: 6 },
  savingsCard: { backgroundColor: colors.card, borderRadius: 12, padding: 16, marginTop: 12, alignItems: 'center', borderWidth: 1 },
  savingsLabel: { color: colors.textSecondary, fontSize: 12, fontWeight: '600' },
  savingsValue: { color: colors.primary, fontSize: 28, fontWeight: '800', marginTop: 4 },
  savingsCompare: { color: colors.textMuted, fontSize: 12, marginTop: 4 },
  timelineTitle: { color: colors.textPrimary, fontSize: 18, fontWeight: '700', marginTop: 24, marginBottom: 12 },
  timelineItem: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12, paddingLeft: 12, borderLeftWidth: 3, gap: 8 },
  timelineDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.textMuted, marginTop: 4 },
  timelineContent: { flex: 1 },
  timelineTime: { color: colors.textPrimary, fontSize: 14, fontWeight: '600' },
  timelineDetail: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  actions: { marginTop: 24, gap: 12 },
  cancelBtn: { alignItems: 'center', paddingVertical: 14 },
  cancelBtnText: { color: colors.danger, fontSize: 16, fontWeight: '700' },
  notFound: { color: colors.textMuted, fontSize: 16 },
});
