import { useEffect } from 'react';
import { useTheme } from '@mui/material/styles';

/**
 * Componente que aplica el atributo data-theme al documento
 * para que las variables CSS respondan al tema actual
 */
const ThemeAttributeApplier = () => {
  const theme = useTheme();

  useEffect(() => {
    // Aplicar atributo data-theme al documento
    document.documentElement.setAttribute('data-theme', theme.palette.mode);
    
    // Cleanup al desmontar
    return () => {
      document.documentElement.removeAttribute('data-theme');
    };
  }, [theme.palette.mode]);

  // Este componente no renderiza nada
  return null;
};

export default ThemeAttributeApplier;