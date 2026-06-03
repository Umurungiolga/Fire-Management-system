import { createContext, useContext, useState, useCallback } from 'react';
import { api, tokenStore } from '../lib/api';

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('twz_user')); } catch { return null; }
  });
  const [ready] = useState(true);

  const persist = (u) => { localStorage.setItem('twz_user', JSON.stringify(u)); setUser(u); };

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    tokenStore.set(data.data);
    persist(data.data.user);
    return data.data.user;
  }, []);

  const register = useCallback(async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    // Do not auto-login — redirect to login page for explicit sign-in.
    return data.data.user;
  }, []);

  const logout = useCallback(async () => {
    try { await api.post('/auth/logout', { refreshToken: tokenStore.refresh }); } catch { /* noop */ }
    tokenStore.clear();
    setUser(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    const { data } = await api.get('/users/me');
    persist(data.data);
    return data.data;
  }, []);

  const hasRole = (...roles) => user && roles.includes(user.role);

  return (
    <AuthCtx.Provider value={{ user, ready, login, register, logout, refreshProfile, hasRole, setUser: persist }}>
      {children}
    </AuthCtx.Provider>
  );
}
