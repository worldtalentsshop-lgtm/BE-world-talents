import React from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import WorldTalentsLogo from './WorldTalentsLogo';

/**
 * Header reutilizable con logo de World Talents
 * Perfecto para páginas públicas o formularios
 */
const WorldTalentsHeader = ({ 
  title,
  subtitle,
  showTitle = true,
  logoSize = 'medium',
  centerAlign = true,
  clickableeLogo = true,
  style = {},
  ...props 
}) => {
  const theme = useTheme();
  const navigate = useNavigate();

  const handleLogoClick = () => {
    if (clickableeLogo) {
      navigate('/');
    }
  };

  return (
    <Box
      sx={{
        textAlign: centerAlign ? 'center' : 'left',
        mb: 4,
        ...style
      }}
      {...props}
    >
      {/* Logo */}
      <WorldTalentsLogo 
        size={logoSize}
        showGlow={true}
        onClick={clickableeLogo ? handleLogoClick : undefined}
        style={{ 
          marginBottom: showTitle ? '16px' : '0',
          cursor: clickableeLogo ? 'pointer' : 'default'
        }}
      />
      
      {/* Title */}
      {showTitle && title && (
        <Typography 
          variant="h4" 
          component="h1"
          sx={{
            color: theme.palette.text.primary,
            fontWeight: 700,
            mb: subtitle ? 2 : 0
          }}
        >
          {title}
        </Typography>
      )}
      
      {/* Subtitle */}
      {subtitle && (
        <Typography 
          variant="body1"
          sx={{
            color: theme.palette.text.secondary,
            maxWidth: '600px',
            margin: centerAlign ? '0 auto' : '0'
          }}
        >
          {subtitle}
        </Typography>
      )}
    </Box>
  );
};

export default WorldTalentsHeader;