import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

const useLanguage = () => {
  const { i18n } = useTranslation();
  const [currentLanguage, setCurrentLanguage] = useState(() => {
    // Obtener idioma del localStorage o usar español por defecto
    const savedLanguage = localStorage.getItem('language');
    return savedLanguage || 'es';
  });

  // Cambiar idioma
  const changeLanguage = (language) => {
    setCurrentLanguage(language);
    localStorage.setItem('language', language);
    i18n.changeLanguage(language);
  };

  // Alternar entre español e inglés
  const toggleLanguage = () => {
    const newLanguage = currentLanguage === 'es' ? 'en' : 'es';
    changeLanguage(newLanguage);
  };

  // Obtener nombre del idioma actual
  const getCurrentLanguageName = () => {
    return currentLanguage === 'es' ? 'Español' : 'English';
  };

  // Obtener flag del idioma actual
  const getCurrentLanguageFlag = () => {
    return currentLanguage === 'es' ? '🇪🇸' : '🇺🇸';
  };

  // Sincronizar con i18next al montar el componente
  useEffect(() => {
    if (i18n.language !== currentLanguage) {
      i18n.changeLanguage(currentLanguage);
    }
  }, [i18n, currentLanguage]);

  return {
    currentLanguage,
    changeLanguage,
    toggleLanguage,
    getCurrentLanguageName,
    getCurrentLanguageFlag,
    isSpanish: currentLanguage === 'es',
    isEnglish: currentLanguage === 'en'
  };
};

export default useLanguage;