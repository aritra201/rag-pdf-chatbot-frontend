import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import * as authApi from '../api/auth';
import type { AuthSessionData, PublicUser } from '../types/api';
import {
  clearSession,
  getAccessToken,
  getRefreshToken,
  getStoredUser,
  setSession,
} from '../utils/storage';

interface AuthContextValue {
  user: PublicUser | null;
  isAuthenticated: boolean;
  applySession: (session: AuthSessionData) => void;
  logout: () => Promise<void>;
  setUser: (user: PublicUser | null) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(() => getStoredUser());

  const isAuthenticated = Boolean(getAccessToken() && user);

  const applySession = useCallback((session: AuthSessionData) => {
    setSession(session.accessToken, session.refreshToken, session.publicUserData);
    setUser(session.publicUserData);
  }, []);

  const logout = useCallback(async () => {
    const refreshToken = getRefreshToken();
    const accessToken = getAccessToken();
    try {
      if (refreshToken) {
        await authApi.logout(refreshToken, accessToken);
      }
    } catch {
      // still clear local session
    } finally {
      clearSession();
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated,
      applySession,
      logout,
      setUser,
    }),
    [user, isAuthenticated, applySession, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}