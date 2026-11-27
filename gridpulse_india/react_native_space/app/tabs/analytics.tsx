import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCarbonControllerGetGenerationMix } from '@/src/api/generated/api';
import { colors } from '@/src/theme/colors';
import type { GenerationMixDto } from '@/src/api/generated/schemas';

const REGIONS_LIST = ['NR', 'WR', 'SR', 'ER', 'NER'];

const FUEL_COLORS: Record<string, string> = {
  solar: colors.solar, wind: colors.wind, hydro: colors.hydro,
  nuclear: colors.nuclear, coal: colors.coal, gas: colors.gas,
  biomass: colors.biomass, imports: colors.imports,
};

const FUEL_LABELS: Record<string, string> = {
  solar: 'Solar', wind: 'Wind', hydro: 'Hydro', nuclear: 'Nuclear',
  coal: 'Coal', gas: 'Gas', biomass: 'Biomass', imports: 'Imports',
};

export default function AnalyticsScreen() {
  const insets = useSafeAreaInsets();
  const [selectedRegion, setSelectedRegion] = useState('NR');
  const { data, isLoading } = useCarbonControllerGetGenerationMix(selectedRegion, {
    query: { refetchInterval: 300000 },
  });

  const mix = data?.mix;
  const entries = mix ? Object.entries(mix).filter(([, v]) => typeof v === 'number' && v > 0).sort(([, a], [, b]) => (b as number) - (a as number)) : [];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Text style={styles.title}>Generation Mix</Text>

      <View style={styles.chipRow}>
        {REGIONS_LIST.map(code => (
          <Pressable
            key={code}
            style={[styles.chip, selectedRegion === code && styles.chipSelected]}
            onPress={() => setSelectedRegion(code)}
          >
            <Text style={[styles.chipText, selectedRegion === code && styles.chipTextSelected]}>{code}</Text>
          </Pressable>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {isLoading ? <Text style={styles.loadingText}>Loading...</Text> : null}

        {/* Visual bar chart */}
        {entries.length > 0 ? (
          <View style={styles.chartCard}>
            {entries.map(([fuel, pct]) => (
              <View key={fuel} style={styles.barRow}>
                <View style={styles.barLabelContainer}>
                  <View style={[styles.fuelDot, { backgroundColor: FUEL_COLORS[fuel] ?? colors.textMuted }]} />
                  <Text style={styles.barLabel}>{FUEL_LABELS[fuel] ?? fuel}</Text>
                </View>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      { width: `${Math.max(2, pct as number)}%`, backgroundColor: FUEL_COLORS[fuel] ?? colors.textMuted },
                    ]}
                  />
                </View>
                <Text style={styles.barPct}>{(pct as number).toFixed(1)}%</Text>
              </View>
            ))}
          </View>
        ) : null}

        {/* Legend cards */}
        <View style={styles.legendGrid}>
          {entries.map(([fuel, pct]) => (
            <View key={fuel} style={[styles.legendCard, { borderLeftColor: FUEL_COLORS[fuel] ?? colors.textMuted }]}>
              <Text style={styles.legendPct}>{(pct as number).toFixed(1)}%</Text>
              <Text style={styles.legendName}>{FUEL_LABELS[fuel] ?? fuel}</Text>
            </View>
          ))}
        </View>

        {data?.updatedAt ? (
          <Text style={styles.updatedAt}>Last updated: {new Date(data.updatedAt).toLocaleTimeString()}</Text>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  title: { color: colors.white, fontSize: 24, fontWeight: '800', paddingHorizontal: 20, paddingTop: 16 },
  chipRow: {
    flexDirection: 'row', gap: 8, paddingHorizontal: 20,
    paddingVertical: 12,
  },
  chip: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
    borderWidth: 1, borderColor: colors.border,
  },
  chipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.textSecondary, fontSize: 13, fontWeight: '600' },
  chipTextSelected: { color: colors.white },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 24 },
  loadingText: { color: colors.textSecondary, textAlign: 'center', marginTop: 32 },
  chartCard: {
    backgroundColor: colors.card, borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: colors.border, gap: 12,
  },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  barLabelContainer: { flexDirection: 'row', alignItems: 'center', width: 90, gap: 6 },
  fuelDot: { width: 8, height: 8, borderRadius: 4 },
  barLabel: { color: colors.textSecondary, fontSize: 12, fontWeight: '600' },
  barTrack: { flex: 1, height: 20, backgroundColor: colors.elevated, borderRadius: 4, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
  barPct: { color: colors.textPrimary, fontSize: 12, fontWeight: '700', width: 45, textAlign: 'right' },
  legendGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  legendCard: {
    backgroundColor: colors.card, borderRadius: 12, padding: 12,
    borderLeftWidth: 3, width: (Dimensions.get('window').width - 48) / 2,
  },
  legendPct: { color: colors.textPrimary, fontSize: 18, fontWeight: '800' },
  legendName: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  updatedAt: { color: colors.textMuted, fontSize: 12, textAlign: 'center', marginTop: 16 },
});
