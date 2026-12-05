import { useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { apiFetch } from '../api/client';
import type { LoginResponse, User } from '../api/types';
import { AuthContext } from './authState';

const TOKEN_KEY = 'token';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [loading, setLoading] = useState(() => localStorage.getItem(TOKEN_KEY) !== null);

  useEffect(() => {
    if (!token) {
      return;
    }
    let ignore = false;
    apiFetch<User>('/me', { token })
      .then((me) => {
        if (!ignore) {
          setUser(me);
        }
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY);
        if (!ignore) {
          setToken(null);
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });
    return () => {
      ignore = true;
    };
  }, [token]);

  const login = useCallback(async (email: string, password: string) => {
    const { user: logged, token: fresh } = await apiFetch<LoginResponse>('/login', {
      method: 'POST',
      body: { email, password },
    });
    localStorage.setItem(TOKEN_KEY, fresh);
    setToken(fresh);
    setUser(logged);
  }, []);

  const logout = useCallback(async () => {
    if (token) {
      await apiFetch('/logout', { method: 'POST', token }).catch(() => {});
    }
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, [token]);

  return <AuthContext.Provider value={{ user, token, loading, login, logout }}>{children}</AuthContext.Provider>;
}
