import React from 'react';
import { Box, useTheme } from '@mui/material';

/**
 * Componente Logo de World Talents
 * Adaptable al tema actual y responsive
 */
const WorldTalentsLogo = ({ 
  size = 'medium',
  showGlow = true,
  style = {},
  onClick,
  alt = "World Talents Logo",
  ...props 
}) => {
  const theme = useTheme();

  // Tamaños predefinidos
  const sizes = {
    small: '40px',
    medium: '80px',
    large: '120px',
    xlarge: '160px'
  };

  // Función para resolver el tamaño (soporta responsividad)
  const getSize = () => {
    if (typeof size === 'object') {
      // Para responsive: { xs: 'small', md: 'large' }
      return size;
    } else if (typeof size === 'string') {
      // Para tamaños predefinidos o CSS custom
      return sizes[size] || size;
    } else {
      // Para valores numéricos directos
      return size;
    }
  };

  // Efectos visuales según el tema
  const getLogoEffects = () => {
    if (!showGlow) return {};
    
    if (theme.palette.mode === 'dark') {
      return {
        filter: 'drop-shadow(0 0 15px rgba(132, 220, 198, 0.4)) drop-shadow(0 0 30px rgba(132, 220, 198, 0.2))',
        transition: 'filter 0.3s ease',
        '&:hover': onClick ? {
          filter: 'drop-shadow(0 0 20px rgba(132, 220, 198, 0.6)) drop-shadow(0 0 40px rgba(132, 220, 198, 0.3))',
          transform: 'scale(1.05)'
        } : {}
      };
    } else {
      return {
        filter: 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.15))',
        transition: 'filter 0.3s ease, transform 0.3s ease',
        '&:hover': onClick ? {
          filter: 'drop-shadow(0 6px 12px rgba(0, 0, 0, 0.25))',
          transform: 'scale(1.05)'
        } : {}
      };
    }
  };

  return (
    <Box
      component="img"
      src="/logo_wt.png"
      alt={alt}
      onClick={onClick}
      sx={{
        height: getSize(),
        width: 'auto',
        cursor: onClick ? 'pointer' : 'default',
        userSelect: 'none',
        ...getLogoEffects(),
        ...style
      }}
      {...props}
    />
  );
};

export default WorldTalentsLogo;