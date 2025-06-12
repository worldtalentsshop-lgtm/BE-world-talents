import React, { useState } from 'react';
import {
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Box,
  Typography,
  Divider,
  CircularProgress
} from '@mui/material';
import {
  Brightness4 as DarkIcon,
  Brightness7 as LightIcon,
  SettingsBrightness as AutoIcon,
  Brightness6 as ThemeIcon
} from '@mui/icons-material';
import { useTheme } from '../../contexts/ThemeContext';

const ThemeToggle = ({ variant = 'icon' }) => {
  const { themeMode, setTheme, getThemeInfo, loading } = useTheme();
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  
  const themeInfo = getThemeInfo();

  const handleClick = (event) => {
    if (variant === 'icon' && !open) {
      // Simple toggle for icon variant
      const newTheme = themeMode === 'light' ? 'dark' : 'light';
      setTheme(newTheme);
    } else {
      // Show menu for menu variant
      setAnchorEl(event.currentTarget);
    }
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleThemeSelect = (theme) => {
    setTheme(theme);
    handleClose();
  };

  const getThemeIcon = () => {
    if (loading) return <CircularProgress size={20} />;
    
    switch (themeMode) {
      case 'dark':
        return <DarkIcon />;
      case 'light':
        return <LightIcon />;
      default:
        return <ThemeIcon />;
    }
  };

  const getThemeLabel = () => {
    if (themeInfo.isSystemAuto) {
      return `Auto (${themeMode})`;
    }
    return themeMode === 'dark' ? 'Dark' : 'Light';
  };

  if (variant === 'menu') {
    return (
      <>
        <Tooltip title={`Current theme: ${getThemeLabel()}`}>
          <IconButton
            onClick={handleClick}
            disabled={loading}
            color="inherit"
            aria-label="theme settings"
          >
            {getThemeIcon()}
          </IconButton>
        </Tooltip>
        
        <Menu
          anchorEl={anchorEl}
          open={open}
          onClose={handleClose}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          PaperProps={{
            sx: { minWidth: 180 }
          }}
        >
          <Box sx={{ px: 2, py: 1 }}>
            <Typography variant="subtitle2" color="text.secondary">
              Theme Settings
            </Typography>
          </Box>
          <Divider />
          
          <MenuItem 
            onClick={() => handleThemeSelect('light')}
            selected={themeInfo.preference === 'light'}
          >
            <ListItemIcon>
              <LightIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Light" />
          </MenuItem>
          
          <MenuItem 
            onClick={() => handleThemeSelect('dark')}
            selected={themeInfo.preference === 'dark'}
          >
            <ListItemIcon>
              <DarkIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Dark" />
          </MenuItem>
          
          <MenuItem 
            onClick={() => handleThemeSelect('auto')}
            selected={themeInfo.preference === 'auto'}
          >
            <ListItemIcon>
              <AutoIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText 
              primary="Auto" 
              secondary={`Follows system (${window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'})`}
            />
          </MenuItem>
        </Menu>
      </>
    );
  }

  // Simple icon toggle variant (default)
  return (
    <Tooltip title={`Switch to ${themeMode === 'light' ? 'dark' : 'light'} mode`}>
      <IconButton
        onClick={handleClick}
        disabled={loading}
        color="inherit"
        aria-label="toggle theme"
      >
        {getThemeIcon()}
      </IconButton>
    </Tooltip>
  );
};

export default ThemeToggle;
