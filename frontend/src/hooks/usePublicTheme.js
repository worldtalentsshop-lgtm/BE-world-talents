import { useState, useEffect } from 'react';

/**
 * Hook para manejar el tema en páginas públicas (sin autenticación)
 * Persiste la preferencia en localStorage y detecta el tema del sistema
 */
export const usePublicTheme = () => {
  const [themeMode, setThemeMode] = useState('dark'); // Default a dark mode

  // Detectar tema inicial
  useEffect(() => {
    const savedTheme = localStorage.getItem('publicThemePreference');
    
    if (savedTheme && (savedTheme === 'light' || savedTheme === 'dark')) {
      setThemeMode(savedTheme);
    } else {
      // Si no hay preferencia guardada, usar dark mode por defecto
      // (más elegante para páginas de landing/auth)
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      setThemeMode('dark'); // Forzar dark mode para mejor UX
      localStorage.setItem('publicThemePreference', 'dark');
    }
  }, []);

  // Escuchar cambios del sistema cuando no hay preferencia manual
  useEffect(() => {
    const savedTheme = localStorage.getItem('publicThemePreference');
    
    if (!savedTheme || savedTheme === 'auto') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      
      const handleSystemThemeChange = (e) => {
        if (!localStorage.getItem('publicThemePreference') || 
            localStorage.getItem('publicThemePreference') === 'auto') {
          setThemeMode(e.matches ? 'dark' : 'light');
        }
      };

      mediaQuery.addListener(handleSystemThemeChange);
      
      return () => {
        mediaQuery.removeListener(handleSystemThemeChange);
      };
    }
  }, []);

  // Cambiar tema manualmente
  const toggleTheme = () => {
    const newTheme = themeMode === 'light' ? 'dark' : 'light';
    setThemeMode(newTheme);
    localStorage.setItem('publicThemePreference', newTheme);
  };

  // Establecer tema específico
  const setTheme = (theme) => {
    if (theme === 'auto') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      setThemeMode(systemTheme);
      localStorage.setItem('publicThemePreference', 'auto');
    } else {
      setThemeMode(theme);
      localStorage.setItem('publicThemePreference', theme);
    }
  };

  return {
    themeMode,
    toggleTheme,
    setTheme,
    isDark: themeMode === 'dark',
    isLight: themeMode === 'light'
  };
};

export default usePublicTheme;