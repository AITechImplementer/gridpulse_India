import { Stack, Redirect } from 'expo-router';
import { useAuth } from '@/src/context/AuthContext';
import { colors } from '@/src/theme/colors';
import { View, ActivityIndicator, StyleSheet } from 'react-native';

export default function AdminLayout() {
  const { user, isLoading } = useAuth();
  if (isLoading) return <View style={styles.splash}><ActivityIndicator color={colors.primary} size="large" /></View>;
  if (user?.role !== 'admin') return <Redirect href="/tabs/profile" />;
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />;
}

const styles = StyleSheet.create({
  splash: { flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' },
});
