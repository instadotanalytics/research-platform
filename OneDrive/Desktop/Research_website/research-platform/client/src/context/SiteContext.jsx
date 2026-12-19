import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const SiteContext = createContext(null);

export const SiteProvider = ({ children }) => {
  const [settings, setSettings] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const refreshSite = useCallback(async () => {
    try {
      const [settingsRes, catRes] = await Promise.all([
        api.get('/public/settings'),
        api.get('/public/categories'),
      ]);
      setSettings(settingsRes.data.data);
      setCategories(catRes.data.data || []);
    } catch (err) {
      console.error('Failed to load site metadata:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSite();
  }, [refreshSite]);

  return (
    <SiteContext.Provider value={{ settings, categories, loading, refreshSite }}>
      {children}
    </SiteContext.Provider>
  );
};

export const useSite = () => useContext(SiteContext);
