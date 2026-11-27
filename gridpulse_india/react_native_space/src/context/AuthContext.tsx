import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authControllerLogin, authControllerSignup, authControllerGetMe, authControllerLogout } from '@/src/api/generated/api';
import { getErrorMessage } from '@/src/api/customFetch';
import type { UserResponseDto } from '@/src/api/generated/schemas';

interface AuthContextType {
  user: UserResponseDto | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null, isAuthenticated: false, isLoading: true,
  login: async () => {}, signup: async () => {}, logout: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserResponseDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const token = await AsyncStorage.getItem('auth_token');
        if (token) {
          const data = await authControllerGetMe();
          setUser(data?.user ?? null);
        }
      } catch {
        await AsyncStorage.removeItem('auth_token');
        await AsyncStorage.removeItem('refresh_token');
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const data = await authControllerLogin({ email, password });
    await AsyncStorage.setItem('auth_token', data?.token ?? '');
    await AsyncStorage.setItem('refresh_token', data?.refreshToken ?? '');
    setUser(data?.user ?? null);
  }, []);

  const signup = useCallback(async (name: string, email: string, password: string) => {
    const data = await authControllerSignup({ email, password, name });
    await AsyncStorage.setItem('auth_token', data?.token ?? '');
    await AsyncStorage.setItem('refresh_token', data?.refreshToken ?? '');
    setUser(data?.user ?? null);
  }, []);

  const logout = useCallback(async () => {
    try {
      const refreshToken = await AsyncStorage.getItem('refresh_token');
      if (refreshToken) {
        await authControllerLogout({ refreshToken }).catch(() => {});
      }
    } finally {
      await AsyncStorage.removeItem('auth_token');
      await AsyncStorage.removeItem('refresh_token');
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
