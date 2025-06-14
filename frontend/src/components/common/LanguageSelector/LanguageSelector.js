import React, { useState } from 'react';
import {
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Typography,
  Box
} from '@mui/material';
import {
  Language as LanguageIcon,
  Check as CheckIcon
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import useLanguage from '../../../hooks/useLanguage';

const LanguageSelector = ({ variant = 'icon', size = 'medium' }) => {
  const { t } = useTranslation();
  const { currentLanguage, changeLanguage, getCurrentLanguageFlag } = useLanguage();
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const languages = [
    {
      code: 'es',
      name: t('settings.spanish'),
      flag: '🇪🇸'
    },
    {
      code: 'en',
      name: t('settings.english'),
      flag: '🇺🇸'
    }
  ];

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLanguageChange = (languageCode) => {
    changeLanguage(languageCode);
    handleClose();
  };

  if (variant === 'button') {
    return (
      <Box>
        <IconButton
          onClick={handleClick}
          size={size}
          sx={{
            backgroundColor: open ? 'action.selected' : 'transparent',
            '&:hover': {
              backgroundColor: 'action.hover'
            }
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="body2">
              {getCurrentLanguageFlag()}
            </Typography>
            <LanguageIcon fontSize="small" />
          </Box>
        </IconButton>

        <Menu
          anchorEl={anchorEl}
          open={open}
          onClose={handleClose}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'right',
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'right',
          }}
        >
          {languages.map((language) => (
            <MenuItem
              key={language.code}
              onClick={() => handleLanguageChange(language.code)}
              selected={currentLanguage === language.code}
            >
              <ListItemIcon>
                <Typography variant="body1">
                  {language.flag}
                </Typography>
              </ListItemIcon>
              <ListItemText primary={language.name} />
              {currentLanguage === language.code && (
                <CheckIcon color="primary" fontSize="small" />
              )}
            </MenuItem>
          ))}
        </Menu>
      </Box>
    );
  }

  // Variant por defecto: solo icono
  return (
    <Box>
      <IconButton
        onClick={handleClick}
        size={size}
        title={t('settings.language')}
        sx={{
          backgroundColor: open ? 'action.selected' : 'transparent',
          '&:hover': {
            backgroundColor: 'action.hover'
          }
        }}
      >
        <LanguageIcon />
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        {languages.map((language) => (
          <MenuItem
            key={language.code}
            onClick={() => handleLanguageChange(language.code)}
            selected={currentLanguage === language.code}
          >
            <ListItemIcon>
              <Typography variant="body1">
                {language.flag}
              </Typography>
            </ListItemIcon>
            <ListItemText primary={language.name} />
            {currentLanguage === language.code && (
              <CheckIcon color="primary" fontSize="small" />
            )}
          </MenuItem>
        ))}
      </Menu>
    </Box>
  );
};

export default LanguageSelector;