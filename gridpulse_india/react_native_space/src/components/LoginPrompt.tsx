import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { GradientButton } from './GradientButton';
import { colors } from '@/src/theme/colors';
import { Ionicons } from '@expo/vector-icons';

export function LoginPrompt() {
  const router = useRouter();
  return (
    <View style={styles.container}>
      <Ionicons name="lock-closed-outline" size={48} color={colors.textMuted} />
      <Text style={styles.title}>Sign in to access this feature</Text>
      <Text style={styles.subtitle}>Create an account or log in to get started</Text>
      <GradientButton title="Log In" onPress={() => router.push('/auth/login')} style={styles.button} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center', padding: 32 },
  title: { color: colors.textPrimary, fontSize: 20, fontWeight: '700', marginTop: 16, textAlign: 'center' },
  subtitle: { color: colors.textSecondary, fontSize: 14, marginTop: 8, textAlign: 'center' },
  button: { marginTop: 24, width: 200 },
});
