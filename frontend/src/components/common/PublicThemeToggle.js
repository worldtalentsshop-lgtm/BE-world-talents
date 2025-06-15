import React from 'react';
import { IconButton, Tooltip, useTheme } from '@mui/material';
import { Brightness4, Brightness7 } from '@mui/icons-material';

/**
 * Botón para alternar tema en páginas públicas
 * Se puede posicionar en cualquier parte de la página
 */
const PublicThemeToggle = ({ onToggle, isDark, position = 'fixed' }) => {
  const theme = useTheme();

  return (
    <Tooltip title={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}>
      <IconButton
        onClick={onToggle}
        sx={{
          position: position,
          top: position === 'fixed' ? 20 : 'auto',
          right: position === 'fixed' ? 20 : 'auto',
          zIndex: 1000,
          bgcolor: theme.palette.background.paper,
          border: `1px solid ${theme.palette.divider}`,
          boxShadow: theme.shadows[2],
          '&:hover': {
            bgcolor: theme.palette.action.hover,
            transform: 'scale(1.1)',
          },
          transition: 'all 0.3s ease',
        }}
        size="medium"
      >
        {isDark ? (
          <Brightness7 sx={{ color: theme.palette.warning.main }} />
        ) : (
          <Brightness4 sx={{ color: theme.palette.primary.main }} />
        )}
      </IconButton>
    </Tooltip>
  );
};

export default PublicThemeToggle;