/**
 * Session state. The token is kept in AsyncStorage so a reload of Expo Go
 * does not sign the user out.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { ApiError, api } from '@/src/api/client';
import type { User } from '@/src/lib/types';

const TOKEN_KEY = 'monotask.token';
const USER_KEY = 'monotask.user';

interface AuthState {
  user: User | null;
  token: string | null;
  /** True until the persisted session has been read back from storage. */
  initialising: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (fullName: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [initialising, setInitialising] = useState(true);

  const persist = useCallback(async (nextToken: string, nextUser: User) => {
    setToken(nextToken);
    setUser(nextUser);
    await AsyncStorage.multiSet([
      [TOKEN_KEY, nextToken],
      [USER_KEY, JSON.stringify(nextUser)],
    ]);
  }, []);

  const signOut = useCallback(async () => {
    setToken(null);
    setUser(null);
    await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
  }, []);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const [[, storedToken], [, storedUser]] = await AsyncStorage.multiGet([TOKEN_KEY, USER_KEY]);
        if (cancelled || !storedToken) return;

        // Show the cached user immediately, then confirm the token still works.
        if (storedUser) {
          try {
            setUser(JSON.parse(storedUser) as User);
          } catch {
            // Ignore a corrupted cache entry; the refresh below fixes it.
          }
        }
        setToken(storedToken);

        try {
          const fresh = await api.me(storedToken);
          if (!cancelled) {
            setUser(fresh);
            await AsyncStorage.setItem(USER_KEY, JSON.stringify(fresh));
          }
        } catch (error) {
          // Only drop the session when the server actively rejects the token.
          // A network blip should not force a sign-in.
          if (error instanceof ApiError && error.status === 401 && !cancelled) {
            await signOut();
          }
        }
      } finally {
        if (!cancelled) setInitialising(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [signOut]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const result = await api.login({ email: email.trim().toLowerCase(), password });
      await persist(result.access_token, result.user);
    },
    [persist],
  );

  const signUp = useCallback(
    async (fullName: string, email: string, password: string) => {
      const result = await api.register({
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
      });
      await persist(result.access_token, result.user);
    },
    [persist],
  );

  const value = useMemo<AuthState>(
    () => ({ user, token, initialising, signIn, signUp, signOut }),
    [user, token, initialising, signIn, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
