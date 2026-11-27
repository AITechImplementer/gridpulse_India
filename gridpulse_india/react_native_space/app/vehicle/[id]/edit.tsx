import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVehiclesControllerList, useVehiclesControllerUpdate } from '@/src/api/generated/api';
import { GradientButton } from '@/src/components/GradientButton';
import { colors } from '@/src/theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { getErrorMessage } from '@/src/api/customFetch';
import { useQueryClient } from '@tanstack/react-query';

export default function EditVehicleScreen() {
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data } = useVehiclesControllerList();
  const updateMutation = useVehiclesControllerUpdate();
  const queryClient = useQueryClient();

  const vehicle = data?.vehicles?.find(v => v?.id === id);
  const [make, setMake] = useState(vehicle?.make ?? '');
  const [model, setModel] = useState(vehicle?.model ?? '');
  const [capacity, setCapacity] = useState(String(vehicle?.batteryCapacityKwh ?? ''));
  const [chargeRate, setChargeRate] = useState(String(vehicle?.maxChargeRateKw ?? ''));
  const [error, setError] = useState('');

  const handleSave = async () => {
    const cap = parseFloat(capacity);
    const rate = parseFloat(chargeRate);
    if (!make?.trim() || !model?.trim()) { setError('Make and model required'); return; }
    if (isNaN(cap) || cap < 1 || cap > 200) { setError('Capacity must be 1-200 kWh'); return; }
    if (isNaN(rate) || rate < 1 || rate > 350) { setError('Rate must be 1-350 kW'); return; }
    setError('');
    try {
      await updateMutation.mutateAsync({
        id,
        data: { make: make.trim(), model: model.trim(), batteryCapacityKwh: cap, maxChargeRateKw: rate },
      });
      queryClient.invalidateQueries({ queryKey: ['/api/vehicles'] });
      router.back();
    } catch (e) {
      setError(getErrorMessage(e, 'Failed to update'));
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()}><Ionicons name="arrow-back" size={24} color={colors.textPrimary} /></Pressable>
          <Text style={styles.headerTitle}>Edit Vehicle</Text>
          <View style={{ width: 24 }} />
        </View>
        <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
          <Text style={styles.label}>Make</Text>
          <TextInput style={styles.input} value={make} onChangeText={setMake} placeholderTextColor={colors.textMuted} />
          <Text style={styles.label}>Model</Text>
          <TextInput style={styles.input} value={model} onChangeText={setModel} placeholderTextColor={colors.textMuted} />
          <Text style={styles.label}>Battery Capacity (kWh)</Text>
          <TextInput style={styles.input} value={capacity} onChangeText={setCapacity} keyboardType="numeric" placeholderTextColor={colors.textMuted} />
          <Text style={styles.label}>Max Charge Rate (kW)</Text>
          <TextInput style={styles.input} value={chargeRate} onChangeText={setChargeRate} keyboardType="numeric" placeholderTextColor={colors.textMuted} />
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          <GradientButton title="Update Vehicle" onPress={handleSave} loading={updateMutation.isPending} style={styles.saveBtn} />
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12 },
  headerTitle: { color: colors.textPrimary, fontSize: 18, fontWeight: '700' },
  form: { padding: 16, paddingBottom: 40 },
  label: { color: colors.textSecondary, fontSize: 13, fontWeight: '600', marginBottom: 6, marginTop: 12 },
  input: { backgroundColor: colors.card, borderRadius: 10, padding: 14, color: colors.textPrimary, fontSize: 16, borderWidth: 1, borderColor: colors.border },
  errorText: { color: colors.danger, fontSize: 14, marginTop: 12, textAlign: 'center' },
  saveBtn: { marginTop: 24 },
});
