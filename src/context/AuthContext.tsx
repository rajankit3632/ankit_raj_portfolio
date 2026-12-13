import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { portfolioApi } from '../services/api';

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: 'admin';
}

interface AuthContextValue {
  token: string | null;
  admin: AdminUser | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  setup: (email: string, password: string, name?: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Holds the server-verified Bearer JWT strictly in React memory (never persisted
 * to localStorage or sessionStorage) to minimize token exposure.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [admin, setAdmin] = useState<AdminUser | null>(null);

  const login = useCallback(async (email: string, password: string) => {
    const result = await portfolioApi.loginAdmin({ email, password });
    setToken(result.token);
    setAdmin(result.admin);
  }, []);

  const setup = useCallback(async (email: string, password: string, name?: string) => {
    const result = await portfolioApi.setupAdmin({ email, password, name });
    setToken(result.token);
    setAdmin(result.admin);
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setAdmin(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        token,
        admin,
        isAuthenticated: Boolean(token && admin),
        login,
        setup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
