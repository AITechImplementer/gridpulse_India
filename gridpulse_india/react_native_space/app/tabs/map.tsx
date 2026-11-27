import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Platform, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useHeatmapControllerGetHeatmap } from '@/src/api/generated/api';
import { colors, intensityColor, intensityColorRGBA } from '@/src/theme/colors';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { HeatmapRegionDto } from '@/src/api/generated/schemas';

const REGIONS_LIST = ['NR', 'WR', 'SR', 'ER', 'NER'];

export default function MapScreen() {
  const insets = useSafeAreaInsets();
  const [selectedRegion, setSelectedRegion] = useState('NR');
  const { data, isLoading, error } = useHeatmapControllerGetHeatmap({
    query: { refetchInterval: 300000 },
  });

  // Cache data
  useEffect(() => {
    if (data?.regions) {
      AsyncStorage.setItem('cache:heatmap', JSON.stringify(data)).catch(() => {});
    }
  }, [data]);

  const regions = data?.regions ?? [];
  const selected = regions?.find((r: HeatmapRegionDto) => r?.regionCode === selectedRegion);

  const getRegionName = (code: string) => {
    const names: Record<string, string> = { NR: 'Northern', WR: 'Western', SR: 'Southern', ER: 'Eastern', NER: 'North-Eastern' };
    return names[code] ?? code;
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Carbon Intensity Map</Text>
        <Text style={styles.subtitle}>India RLDC Regions</Text>
      </View>

      {/* Region grid - works on all platforms */}
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={styles.regionGrid}>
          {REGIONS_LIST.map(code => {
            const region = regions?.find((r: HeatmapRegionDto) => r?.regionCode === code);
            const intensity = region?.intensityGco2Kwh ?? 0;
            const isSelected = code === selectedRegion;
            return (
              <Pressable
                key={code}
                style={[
                  styles.regionCard,
                  { borderColor: isSelected ? intensityColor(intensity) : colors.border },
                  isSelected && { borderWidth: 2 },
                ]}
                onPress={() => setSelectedRegion(code)}
                accessibilityLabel={`${getRegionName(code)} region`}
              >
                <View style={[styles.intensityDot, { backgroundColor: intensityColor(intensity) }]} />
                <Text style={styles.regionCode}>{code}</Text>
                <Text style={styles.regionName}>{getRegionName(code)}</Text>
                <Text style={[styles.intensityValue, { color: intensityColor(intensity) }]}>
                  {Math.round(intensity)}
                </Text>
                <Text style={styles.intensityUnit}>gCO₂/kWh</Text>
              </Pressable>
            );
          })}
        </View>

        {/* Selected region detail */}
        {selected ? (
          <View style={styles.detailCard}>
            <View style={styles.detailHeader}>
              <View style={[styles.bigDot, { backgroundColor: intensityColor(selected?.intensityGco2Kwh ?? 0) }]} />
              <View>
                <Text style={styles.detailName}>{selected?.name ?? selectedRegion}</Text>
                <Text style={styles.detailCode}>{selected?.regionCode}</Text>
              </View>
            </View>
            <Text style={[styles.bigIntensity, { color: intensityColor(selected?.intensityGco2Kwh ?? 0) }]}>
              {Math.round(selected?.intensityGco2Kwh ?? 0)}
            </Text>
            <Text style={styles.bigUnit}>gCO₂eq/kWh</Text>
            {selected?.updatedAt ? (
              <Text style={styles.updatedAt}>
                Updated {getTimeAgo(selected.updatedAt)}
              </Text>
            ) : null}
          </View>
        ) : null}

        {/* Intensity legend */}
        <View style={styles.legendCard}>
          <Text style={styles.legendTitle}>Carbon Intensity Scale</Text>
          <View style={styles.legendRow}>
            {[
              { label: 'Low (0-200)', color: colors.primary },
              { label: 'Medium (200-400)', color: colors.warning },
              { label: 'High (400-600)', color: colors.orange },
              { label: 'Very High (600+)', color: colors.danger },
            ].map(item => (
              <View key={item.label} style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                <Text style={styles.legendLabel}>{item.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {isLoading ? <Text style={styles.loadingText}>Loading data...</Text> : null}
        {error ? <Text style={styles.errorText}>Failed to load data</Text> : null}
      </ScrollView>

      {/* Region selector chips */}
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
    </View>
  );
}

function getTimeAgo(dateStr: string): string {
  try {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  } catch {
    return '';
  }
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: 20, paddingVertical: 16 },
  title: { color: colors.white, fontSize: 24, fontWeight: '800' },
  subtitle: { color: colors.textSecondary, fontSize: 14, marginTop: 2 },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 24 },
  regionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  regionCard: {
    backgroundColor: colors.card, borderRadius: 16, padding: 16,
    width: (Dimensions.get('window').width - 44) / 2,
    borderWidth: 1, borderColor: colors.border, alignItems: 'center',
  },
  intensityDot: { width: 10, height: 10, borderRadius: 5, marginBottom: 8 },
  regionCode: { color: colors.textPrimary, fontSize: 18, fontWeight: '800' },
  regionName: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  intensityValue: { fontSize: 28, fontWeight: '800', marginTop: 8 },
  intensityUnit: { color: colors.textMuted, fontSize: 11, marginTop: 2 },
  detailCard: {
    backgroundColor: colors.card, borderRadius: 16, padding: 20, marginTop: 16,
    alignItems: 'center', borderWidth: 1, borderColor: colors.border,
  },
  detailHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  bigDot: { width: 16, height: 16, borderRadius: 8 },
  detailName: { color: colors.textPrimary, fontSize: 18, fontWeight: '700' },
  detailCode: { color: colors.textSecondary, fontSize: 13 },
  bigIntensity: { fontSize: 48, fontWeight: '800' },
  bigUnit: { color: colors.textSecondary, fontSize: 14, marginTop: 4 },
  updatedAt: { color: colors.textMuted, fontSize: 12, marginTop: 8 },
  legendCard: {
    backgroundColor: colors.card, borderRadius: 16, padding: 16, marginTop: 16,
    borderWidth: 1, borderColor: colors.border,
  },
  legendTitle: { color: colors.textSecondary, fontSize: 13, fontWeight: '600', marginBottom: 12 },
  legendRow: { gap: 8 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { color: colors.textSecondary, fontSize: 12 },
  chipRow: {
    flexDirection: 'row', justifyContent: 'center', gap: 8,
    paddingVertical: 12, paddingHorizontal: 16,
    backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border,
  },
  chip: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
    borderWidth: 1, borderColor: colors.border,
  },
  chipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.textSecondary, fontSize: 13, fontWeight: '600' },
  chipTextSelected: { color: colors.white },
  loadingText: { color: colors.textSecondary, textAlign: 'center', marginTop: 16 },
  errorText: { color: colors.danger, textAlign: 'center', marginTop: 16 },
});
