import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput, Platform, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/src/context/AuthContext';
import { LoginPrompt } from '@/src/components/LoginPrompt';
import { GradientButton } from '@/src/components/GradientButton';
import { colors, intensityColor } from '@/src/theme/colors';
import { useVehiclesControllerList, useSchedulesControllerCreate } from '@/src/api/generated/api';
import { getErrorMessage } from '@/src/api/customFetch';
import type { ScheduleResponseDto, ScheduleIntervalDto } from '@/src/api/generated/schemas';
import { Ionicons } from '@expo/vector-icons';

const REGIONS_LIST = ['NR', 'WR', 'SR', 'ER', 'NER'];

export default function ScheduleScreen() {
  const insets = useSafeAreaInsets();
  const { isAuthenticated } = useAuth();
  const { data: vehiclesData } = useVehiclesControllerList({ query: { enabled: isAuthenticated } });
  const createMutation = useSchedulesControllerCreate();

  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [region, setRegion] = useState('NR');
  const [currentSoc, setCurrentSoc] = useState('30');
  const [targetSoc, setTargetSoc] = useState('80');
  const [deadlineHours, setDeadlineHours] = useState('12');
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  if (!isAuthenticated) return <LoginPrompt />;

  const vehicles = vehiclesData?.vehicles ?? [];
  const activeVehicleId = selectedVehicle || vehicles?.[0]?.id || '';

  const handleGenerate = async () => {
    if (!activeVehicleId) { setError('Please add a vehicle first'); return; }
    const cs = parseInt(currentSoc) || 0;
    const ts = parseInt(targetSoc) || 80;
    const hours = parseFloat(deadlineHours) || 12;
    if (cs >= ts) { setError('Target SoC must be greater than current SoC'); return; }
    if (hours <= 0 || hours > 48) { setError('Deadline must be between 0 and 48 hours'); return; }

    setError('');
    setResult(null);
    const deadline = new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
    try {
      const res = await createMutation.mutateAsync({
        data: { vehicleId: activeVehicleId, regionCode: region, currentSoc: cs, targetSoc: ts, deadline },
      });
      setResult(res);
    } catch (e) {
      setError(getErrorMessage(e, 'Failed to generate schedule'));
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Text style={styles.title}>Smart Charging</Text>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Vehicle selector */}
        <Text style={styles.label}>Vehicle</Text>
        {vehicles.length === 0 ? (
          <View style={styles.noVehicleCard}>
            <Ionicons name="car-outline" size={32} color={colors.textMuted} />
            <Text style={styles.noVehicleText}>Add a vehicle first</Text>
          </View>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.vehicleScroll}>
            {vehicles.map(v => (
              <Pressable
                key={v?.id}
                style={[styles.vehicleChip, activeVehicleId === v?.id && styles.vehicleChipSelected]}
                onPress={() => setSelectedVehicle(v?.id ?? '')}
              >
                <Text style={[styles.vehicleChipText, activeVehicleId === v?.id && styles.vehicleChipTextSelected]}>
                  {v?.make} {v?.model}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        )}

        {/* Region */}
        <Text style={styles.label}>Region</Text>
        <View style={styles.chipRow}>
          {REGIONS_LIST.map(code => (
            <Pressable key={code} style={[styles.chip, region === code && styles.chipSelected]} onPress={() => setRegion(code)}>
              <Text style={[styles.chipText, region === code && styles.chipTextSelected]}>{code}</Text>
            </Pressable>
          ))}
        </View>

        {/* SoC inputs */}
        <View style={styles.socRow}>
          <View style={styles.socInput}>
            <Text style={styles.label}>Current SoC (%)</Text>
            <TextInput style={styles.input} value={currentSoc} onChangeText={setCurrentSoc} keyboardType="numeric" placeholder="0-99" placeholderTextColor={colors.textMuted} />
          </View>
          <View style={styles.socInput}>
            <Text style={styles.label}>Target SoC (%)</Text>
            <TextInput style={styles.input} value={targetSoc} onChangeText={setTargetSoc} keyboardType="numeric" placeholder="1-100" placeholderTextColor={colors.textMuted} />
          </View>
        </View>

        {/* Deadline */}
        <Text style={styles.label}>Deadline (hours from now)</Text>
        <TextInput style={styles.input} value={deadlineHours} onChangeText={setDeadlineHours} keyboardType="numeric" placeholder="e.g. 12" placeholderTextColor={colors.textMuted} />

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <GradientButton
          title="Generate Schedule"
          onPress={handleGenerate}
          loading={createMutation.isPending}
          disabled={!activeVehicleId}
          style={styles.generateBtn}
        />

        {/* Results */}
        {result ? (
          <View style={styles.resultSection}>
            {'feasible' in result && result.feasible === false ? (
              <View style={styles.infeasibleCard}>
                <Ionicons name="warning" size={24} color={colors.warning} />
                <Text style={styles.infeasibleText}>{result?.reason ?? 'Schedule not feasible'}</Text>
              </View>
            ) : (
              <>
                <View style={styles.savingsCard}>
                  <Text style={styles.savingsLabel}>Carbon Saved</Text>
                  <Text style={styles.savingsValue}>{Math.round(result?.carbonSavedGrams ?? 0)} g CO₂</Text>
                  <Text style={styles.savingsCompare}>
                    vs {Math.round(result?.immediateChargingCarbonGrams ?? 0)} g CO₂ immediate
                  </Text>
                  {result?.isMockForecast ? (
                    <Text style={styles.mockBadge}>Based on forecast estimate</Text>
                  ) : null}
                </View>

                <Text style={styles.intervalsTitle}>Charging Windows</Text>
                {(result?.intervals ?? []).map((interval: ScheduleIntervalDto, i: number) => (
                  <View key={i} style={[styles.intervalCard, { borderLeftColor: intensityColor(interval?.intensityGco2Kwh ?? 0) }]}>
                    <View style={styles.intervalTime}>
                      <Text style={styles.intervalTimeText}>
                        {formatTime(interval?.start)} – {formatTime(interval?.end)}
                      </Text>
                    </View>
                    <View style={styles.intervalStats}>
                      <Text style={styles.intervalKwh}>{(interval?.estimatedKwh ?? 0).toFixed(1)} kWh</Text>
                      <Text style={styles.intervalCarbon}>{Math.round(interval?.estimatedCarbonGrams ?? 0)} g CO₂</Text>
                    </View>
                  </View>
                ))}
              </>
            )}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

function formatTime(isoStr?: string): string {
  if (!isoStr) return '';
  try {
    return new Date(isoStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch { return ''; }
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  title: { color: colors.white, fontSize: 24, fontWeight: '800', paddingHorizontal: 20, paddingTop: 16 },
  scrollContent: { padding: 16, paddingBottom: 40 },
  label: { color: colors.textSecondary, fontSize: 13, fontWeight: '600', marginBottom: 6, marginTop: 12 },
  input: {
    backgroundColor: colors.card, borderRadius: 10, padding: 14,
    color: colors.textPrimary, fontSize: 16, borderWidth: 1, borderColor: colors.border,
  },
  noVehicleCard: {
    backgroundColor: colors.card, borderRadius: 12, padding: 24,
    alignItems: 'center', gap: 8, borderWidth: 1, borderColor: colors.border,
  },
  noVehicleText: { color: colors.textMuted, fontSize: 14 },
  vehicleScroll: { flexGrow: 0 },
  vehicleChip: {
    paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12,
    backgroundColor: colors.card, marginRight: 8, borderWidth: 1, borderColor: colors.border,
  },
  vehicleChipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  vehicleChipText: { color: colors.textSecondary, fontSize: 14, fontWeight: '600' },
  vehicleChipTextSelected: { color: colors.white },
  chipRow: { flexDirection: 'row', gap: 8 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: colors.border },
  chipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.textSecondary, fontSize: 13, fontWeight: '600' },
  chipTextSelected: { color: colors.white },
  socRow: { flexDirection: 'row', gap: 12 },
  socInput: { flex: 1 },
  generateBtn: { marginTop: 20 },
  errorText: { color: colors.danger, fontSize: 14, marginTop: 8, textAlign: 'center' },
  resultSection: { marginTop: 24 },
  infeasibleCard: {
    backgroundColor: 'rgba(251,191,36,0.1)', borderRadius: 12, padding: 16,
    flexDirection: 'row', alignItems: 'center', gap: 12,
  },
  infeasibleText: { color: colors.warning, fontSize: 14, flex: 1 },
  savingsCard: {
    backgroundColor: colors.card, borderRadius: 16, padding: 20,
    alignItems: 'center', borderWidth: 1, borderColor: colors.primary,
  },
  savingsLabel: { color: colors.textSecondary, fontSize: 13, fontWeight: '600' },
  savingsValue: { color: colors.primary, fontSize: 32, fontWeight: '800', marginTop: 4 },
  savingsCompare: { color: colors.textMuted, fontSize: 13, marginTop: 4 },
  mockBadge: { color: colors.warning, fontSize: 11, marginTop: 8 },
  intervalsTitle: { color: colors.textPrimary, fontSize: 18, fontWeight: '700', marginTop: 20, marginBottom: 12 },
  intervalCard: {
    backgroundColor: colors.card, borderRadius: 12, padding: 14,
    marginBottom: 8, borderLeftWidth: 3, borderWidth: 1, borderColor: colors.border,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  intervalTime: {},
  intervalTimeText: { color: colors.textPrimary, fontSize: 14, fontWeight: '600' },
  intervalStats: { alignItems: 'flex-end' },
  intervalKwh: { color: colors.textPrimary, fontSize: 14, fontWeight: '700' },
  intervalCarbon: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
});
