import React, { createContext, useContext, useState, useEffect } from 'react';
import { usersApi, moderationApi, demoApi } from '../services/api';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [moderationConfig, setModerationConfig] = useState({
    moderationMode: 'Gemini',
    modelName: 'gemini-1.5-flash',
    hasApiKeyConfigured: false
  });
  const [scenarios, setScenarios] = useState([]);
  const [activeScenario, setActiveScenario] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const showToast = (message, type = 'info', duration = 4000) => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, duration);
  };

  const triggerRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  const fetchInitialData = async () => {
    try {
      setIsLoading(true);
      const [usersData, configData, scenariosData] = await Promise.allSettled([
        usersApi.getUsers(),
        moderationApi.getConfig(),
        demoApi.getScenarios()
      ]);

      if (usersData.status === 'fulfilled' && usersData.value.length > 0) {
        setUsers(usersData.value);
        // Default to Alex (or first user) if not selected
        if (!currentUser) {
          const alex = usersData.value.find(u => u.username === 'alex123') || usersData.value[0];
          setCurrentUser(alex);
        }
      }

      if (configData.status === 'fulfilled') {
        setModerationConfig(configData.value);
      }

      if (scenariosData.status === 'fulfilled') {
        setScenarios(scenariosData.value);
      }
    } catch (err) {
      console.error('Failed to load initial context data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, [refreshKey]);

  const resetDemoData = async () => {
    try {
      setIsLoading(true);
      await demoApi.resetData();
      showToast('Demo data successfully reset to baseline.', 'success');
      triggerRefresh();
    } catch (err) {
      showToast('Failed to reset demo data.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AppContext.Provider value={{
      users,
      currentUser,
      setCurrentUser,
      moderationConfig,
      scenarios,
      activeScenario,
      setActiveScenario,
      isLoading,
      toast,
      showToast,
      refreshKey,
      triggerRefresh,
      resetDemoData
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
