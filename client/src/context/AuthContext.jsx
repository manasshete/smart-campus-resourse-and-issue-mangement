import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, setAuthTokenGetter, setAuthTokenSetter } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [bootstrapping, setBootstrapping] = useState(true);

  useEffect(() => {
    setAuthTokenGetter(() => accessToken);
  }, [accessToken]);

  useEffect(() => {
    setAuthTokenSetter((t) => setAccessToken(t));
  }, []);

  const hydrateUser = useCallback(async (token) => {
    const me = await api.get('/api/auth/me', {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    setUser(me.data?.data ?? null);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.post('/api/auth/refresh-token');
        const token = res.data?.data?.accessToken ?? null;
        if (cancelled) return;
        if (token) {
          setAccessToken(token);
          await hydrateUser(token);
        } else {
          setUser(null);
        }
      } catch {
        if (!cancelled) {
          setAccessToken(null);
          setUser(null);
        }
      } finally {
        if (!cancelled) setBootstrapping(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [hydrateUser]);

  const login = useCallback(
    async ({ email, password, role }) => {
      const res = await api.post('/api/auth/login', { email, password, role });
      const payload = res.data?.data;
      const token = payload?.accessToken;
      const u = payload?.user;
      if (!token || !u) throw new Error('Login failed');
      setAccessToken(token);
      setUser(u);
      return u;
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await api.post('/api/auth/logout');
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      role: user?.role ?? null,
      accessToken,
      bootstrapping,
      login,
      logout,
      setUser,
    }),
    [user, accessToken, bootstrapping, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
