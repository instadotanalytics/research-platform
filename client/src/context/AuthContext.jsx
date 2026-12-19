import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { setAuthToken } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const checkSession = useCallback(async () => {
    try {
      const res = await api.get('/admin/auth/me');
      setAdmin(res.data.data.admin);
    } catch {
      setAdmin(null);
      setAuthToken('');
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const login = async (email, password) => {
    const res = await api.post('/admin/auth/login', { email, password });
    if (res.data.data?.token) {
      setAuthToken(res.data.data.token);
    }
    setAdmin(res.data.data.admin);
    return res.data.data.admin;
  };

  const logout = async () => {
    try {
      await api.post('/admin/auth/logout');
    } finally {
      setAuthToken('');
      setAdmin(null);
    }
  };

  return (
    <AuthContext.Provider value={{ admin, setAdmin, authLoading, login, logout, checkSession }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
