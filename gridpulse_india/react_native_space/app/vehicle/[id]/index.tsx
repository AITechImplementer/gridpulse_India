import React from 'react';
import { View, Text, StyleSheet, Pressable, Alert, Platform } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVehiclesControllerList, useVehiclesControllerRemove } from '@/src/api/generated/api';
import { colors } from '@/src/theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { useQueryClient } from '@tanstack/react-query';

export default function VehicleDetailScreen() {
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data } = useVehiclesControllerList();
  const deleteMutation = useVehiclesControllerRemove();
  const queryClient = useQueryClient();

  const vehicle = data?.vehicles?.find(v => v?.id === id);

  const handleDelete = async () => {
    const doDelete = async () => {
      await deleteMutation.mutateAsync({ id });
      queryClient.invalidateQueries({ queryKey: ['/api/vehicles'] });
      router.back();
    };
    if (Platform.OS === 'web') {
      if (confirm('Delete this vehicle?')) await doDelete();
    } else {
      Alert.alert('Delete Vehicle', 'Are you sure?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: doDelete },
      ]);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}><Ionicons name="arrow-back" size={24} color={colors.textPrimary} /></Pressable>
        <Text style={styles.headerTitle}>{vehicle?.make ?? ''} {vehicle?.model ?? ''}</Text>
        <Pressable onPress={() => router.push(`/vehicle/${id}/edit`)}><Ionicons name="pencil" size={20} color={colors.primary} /></Pressable>
      </View>

      {vehicle ? (
        <View style={styles.content}>
          <View style={styles.card}>
            <Text style={styles.fieldLabel}>Battery Capacity</Text>
            <Text style={styles.fieldValue}>{vehicle.batteryCapacityKwh} kWh</Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.fieldLabel}>Max Charge Rate</Text>
            <Text style={styles.fieldValue}>{vehicle.maxChargeRateKw} kW</Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.fieldLabel}>Added</Text>
            <Text style={styles.fieldValue}>{vehicle.createdAt ? new Date(vehicle.createdAt).toLocaleDateString() : ''}</Text>
          </View>
          <Pressable style={styles.deleteBtn} onPress={handleDelete}>
            <Ionicons name="trash-outline" size={20} color={colors.danger} />
            <Text style={styles.deleteBtnText}>Delete Vehicle</Text>
          </Pressable>
        </View>
      ) : (
        <Text style={styles.notFound}>Vehicle not found</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12 },
  headerTitle: { color: colors.textPrimary, fontSize: 18, fontWeight: '700', flex: 1, textAlign: 'center' },
  content: { padding: 16, gap: 12 },
  card: { backgroundColor: colors.card, borderRadius: 12, padding: 16, borderWidth: 1, borderColor: colors.border },
  fieldLabel: { color: colors.textSecondary, fontSize: 12, fontWeight: '600' },
  fieldValue: { color: colors.textPrimary, fontSize: 18, fontWeight: '700', marginTop: 4 },
  deleteBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 24, paddingVertical: 16 },
  deleteBtnText: { color: colors.danger, fontSize: 16, fontWeight: '700' },
  notFound: { color: colors.textMuted, textAlign: 'center', marginTop: 32 },
});
