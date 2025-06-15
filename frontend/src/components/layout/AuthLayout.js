import React from 'react';
import { Outlet } from 'react-router-dom';
import { Box, useTheme } from '@mui/material';
import PublicThemeToggle from '../common/PublicThemeToggle';
import { useTheme as useAppTheme } from '../../contexts/ThemeContext';

const AuthLayout = () => {
  const theme = useTheme();
  const { toggleTheme, isDark } = useAppTheme();
  
  // Dynamic backgrounds based on theme mode
  const getBackground = () => {
    if (theme.palette.mode === 'dark') {
      return {
        background: `linear-gradient(135deg, 
          ${theme.palette.background.default} 0%, 
          ${theme.palette.background.paper} 50%, 
          #1a1a1a 100%)`,
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `radial-gradient(circle at top right, 
            ${theme.palette.primary.main}15 0%, 
            transparent 50%),
            radial-gradient(circle at bottom left, 
            ${theme.palette.primary.main}10 0%, 
            transparent 50%)`,
          zIndex: -1
        }
      };
    } else {
      return {
        background: `linear-gradient(135deg, 
          ${theme.palette.primary.light} 0%, 
          ${theme.palette.background.default} 50%, 
          ${theme.palette.primary.main}20 100%)`
      };
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        ...getBackground()
      }}
    >
      <PublicThemeToggle 
        onToggle={toggleTheme}
        isDark={isDark}
        position="fixed"
      />
      <Outlet />
    </Box>
  );
};

export default AuthLayout;
