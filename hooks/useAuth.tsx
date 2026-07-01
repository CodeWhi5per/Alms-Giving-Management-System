'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { useRouter } from 'next/navigation';

interface AuthState {
  authenticated: boolean;
  user: string | null;
  role: 'admin' | 'guest' | null;
  isAdmin: boolean;
  isGuest: boolean;
  isLoading: boolean;
}

interface AuthContextType extends AuthState {
  checkAuth: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [authState, setAuthState] = useState<AuthState>({
    authenticated: false,
    user: null,
    role: null,
    isAdmin: false,
    isGuest: false,
    isLoading: true,
  });

  const checkAuth = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/check');
      const data = await res.json();

      setAuthState({
        authenticated: data.authenticated,
        user: data.user || null,
        role: data.role || null,
        isAdmin: data.isAdmin || false,
        isGuest: data.isGuest || false,
        isLoading: false,
      });

      // Redirect to login if not authenticated
      if (!data.authenticated) {
        router.push('/login');
      }
    } catch {
      setAuthState({
        authenticated: false,
        user: null,
        role: null,
        isAdmin: false,
        isGuest: false,
        isLoading: false,
      });
      router.push('/login');
    }
  }, [router]);

  const logout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setAuthState({
        authenticated: false,
        user: null,
        role: null,
        isAdmin: false,
        isGuest: false,
        isLoading: false,
      });
      router.push('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  }, [router]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <AuthContext.Provider value={{ ...authState, checkAuth, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

