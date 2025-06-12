import React, { createContext, useContext, useEffect, useState } from 'react';
import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import { useSelector } from 'react-redux';
import { createAppTheme } from '../theme';
import api from '../services/api';
import toast from 'react-hot-toast';

// 🎨 Theme Context
const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

// 🌗 Theme Provider Component
export const ThemeProvider = ({ children }) => {
  const { user } = useSelector((state) => state.auth);
  const [themeMode, setThemeMode] = useState('light');
  const [loading, setLoading] = useState(false);

  // 🔄 Initialize theme from user preferences or system
  useEffect(() => {
    if (user?.theme) {
      // Use user's saved preference
      const userTheme = user.theme;
      if (userTheme === 'auto') {
        // Detect system preference
        const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        setThemeMode(systemTheme);
      } else {
        setThemeMode(userTheme);
      }
    } else {
      // Default to light theme for guests or users without preference
      setThemeMode('light');
    }
  }, [user]);

  // 🎯 Listen to system theme changes when user preference is 'auto'
  useEffect(() => {
    if (user?.theme === 'auto') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      
      const handleSystemThemeChange = (e) => {
        setThemeMode(e.matches ? 'dark' : 'light');
      };

      mediaQuery.addListener(handleSystemThemeChange);
      
      return () => {
        mediaQuery.removeListener(handleSystemThemeChange);
      };
    }
  }, [user?.theme]);

  // 🔄 Update theme preference in backend
  const updateThemePreference = async (newTheme) => {
    if (!user) {
      toast.error('Please login to save theme preferences');
      return;
    }

    setLoading(true);
    try {
      await api.patch('/users/preferences', { theme: newTheme });
      
      // Update local state immediately for better UX
      if (newTheme === 'auto') {
        const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        setThemeMode(systemTheme);
      } else {
        setThemeMode(newTheme);
      }
      
      toast.success(`Theme changed to ${newTheme === 'auto' ? 'system' : newTheme} mode`);
    } catch (error) {
      console.error('Failed to update theme preference:', error);
      toast.error('Failed to save theme preference');
    } finally {
      setLoading(false);
    }
  };

  // 🎨 Toggle between light and dark (for simple toggle)
  const toggleTheme = () => {
    const newTheme = themeMode === 'light' ? 'dark' : 'light';
    updateThemePreference(newTheme);
  };

  // 🎨 Set specific theme
  const setTheme = (theme) => {
    updateThemePreference(theme);
  };

  // 📱 Get current theme info
  const getThemeInfo = () => ({
    current: themeMode,
    preference: user?.theme || 'light',
    isSystemAuto: user?.theme === 'auto',
    isDark: themeMode === 'dark',
    isLight: themeMode === 'light'
  });

  const contextValue = {
    themeMode,
    toggleTheme,
    setTheme,
    updateThemePreference,
    getThemeInfo,
    loading,
    // Helper methods
    isDark: themeMode === 'dark',
    isLight: themeMode === 'light',
    isAuto: user?.theme === 'auto'
  };

  return (
    <ThemeContext.Provider value={contextValue}>
      <MuiThemeProvider theme={createAppTheme(themeMode)}>
        <CssBaseline />
        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  );
};

export default ThemeContext;
