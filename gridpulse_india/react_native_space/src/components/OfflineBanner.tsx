import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useOffline } from '@/src/context/OfflineContext';
import { colors } from '@/src/theme/colors';

export function OfflineBanner() {
  const { isOffline } = useOffline();
  if (!isOffline) return null;
  return (
    <View style={styles.banner}>
      <Text style={styles.text}>You're offline — showing cached data</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: '#F59E0B',
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  text: {
    color: colors.black,
    fontSize: 13,
    fontWeight: '600',
  },
});
