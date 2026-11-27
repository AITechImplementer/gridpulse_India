import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/src/context/AuthContext';
import { OfflineProvider } from '@/src/context/OfflineContext';
import { OfflineBanner } from '@/src/components/OfflineBanner';
import { ErrorBoundary } from '@/src/components/ErrorBoundary';
import { colors } from '@/src/theme/colors';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 60000 } },
});

export default function RootLayout() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <OfflineProvider>
            <StatusBar style="light" />
            <OfflineBanner />
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
              <Stack.Screen name="auth" />
              <Stack.Screen name="tabs" />
              <Stack.Screen name="vehicle" options={{ headerShown: false }} />
              <Stack.Screen name="schedule" options={{ headerShown: false }} />
              <Stack.Screen name="admin" options={{ headerShown: false }} />
            </Stack>
          </OfflineProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
