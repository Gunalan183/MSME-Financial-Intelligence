import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

const storeToken = (token, remember = true) => {
  const store = remember ? localStorage : sessionStorage;
  store.setItem('msme_token', token);
  (remember ? sessionStorage : localStorage).removeItem('msme_token');
};

const clearToken = () => {
  localStorage.removeItem('msme_token');
  sessionStorage.removeItem('msme_token');
};

const hasToken = () => !!(localStorage.getItem('msme_token') || sessionStorage.getItem('msme_token'));

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [business, setBusiness] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadMe = async () => {
    try {
      const { data } = await api.get('/api/auth/me');
      setUser(data.user);
      setBusiness(data.business);
    } catch {
      setUser(null);
      setBusiness(null);
      clearToken();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (hasToken()) loadMe();
    else setLoading(false);
  }, []);

  const login = async (email, password, rememberMe = true) => {
    const { data } = await api.post('/api/auth/login', { email, password });
    storeToken(data.access_token, rememberMe);
    await loadMe();
  };

  const register = async (payload) => {
    const { data } = await api.post('/api/auth/register', payload);
    storeToken(data.access_token, true);
    await loadMe();
  };

  const logout = () => {
    clearToken();
    setUser(null);
    setBusiness(null);
  };

  return (
    <AuthContext.Provider value={{ user, business, loading, login, register, logout, reload: loadMe }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
