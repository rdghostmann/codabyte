import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { AuthUser } from '../types';

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  unreadNotifications: number;
  apiFetch: <T = any>(url: string, options?: RequestInit) => Promise<T>;
  login: (email: string, password: string) => Promise<AuthUser>;
  bootstrapAdmin: (payload: { fullName: string; email: string; password: string; bootstrapSecret?: string }) => Promise<AuthUser>;
  acceptInvite: (payload: { token: string; fullName: string; password: string }) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  setUnreadNotifications: React.Dispatch<React.SetStateAction<number>>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  // Keep bearer token strictly in React memory (never persisted to browser storage)
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  const apiFetch = useCallback(
    async <T = any>(url: string, options: RequestInit = {}): Promise<T> => {
      const headers = new Headers(options.headers || {});
      headers.set('X-Requested-With', 'XMLHttpRequest');
      if (options.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      const res = await fetch(url, {
        ...options,
        headers,
        credentials: 'include',
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.error || `Request failed (${res.status})`);
      }
      return json as T;
    },
    [token]
  );

  const refreshUser = useCallback(async () => {
    try {
      const data = await apiFetch<{ user: AuthUser; unreadNotifications: number }>('/api/auth/me');
      setUser(data.user);
      setUnreadNotifications(data.unreadNotifications || 0);
    } catch {
      setUser(null);
      setUnreadNotifications(0);
    } finally {
      setLoading(false);
    }
  }, [apiFetch]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string): Promise<AuthUser> => {
    const data = await apiFetch<{ user: AuthUser; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const bootstrapAdmin = async (payload: {
    fullName: string;
    email: string;
    password: string;
    bootstrapSecret?: string;
  }): Promise<AuthUser> => {
    const data = await apiFetch<{ user: AuthUser; token: string }>('/api/auth/bootstrap', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const acceptInvite = async (payload: {
    token: string;
    fullName: string;
    password: string;
  }): Promise<AuthUser> => {
    const data = await apiFetch<{ user: AuthUser; token: string }>('/api/auth/accept-invite', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } finally {
      setToken(null);
      setUser(null);
      setUnreadNotifications(0);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        unreadNotifications,
        apiFetch,
        login,
        bootstrapAdmin,
        acceptInvite,
        logout,
        refreshUser,
        setUnreadNotifications,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

export function getHomeRouteForRole(role: AuthUser['role']): string {
  if (role === 'super_admin' || role === 'admin') return '/dashboard';
  if (role === 'investor') return '/investor/dashboard';
  return '/developer/dashboard';
}
