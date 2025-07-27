import React from 'react';
import { Button, Box } from '@mui/material';
import { ArrowBack, Nfc } from '@mui/icons-material';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

/**
 * Botón para volver a la vista NFC desde el perfil completo
 */
const BackToNfcButton = ({ pensationId }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const fromNfc = searchParams.get('from') === 'nfc';
  const deviceId = searchParams.get('pensationId') || pensationId;

  if (!fromNfc || !deviceId) return null;

  const handleBack = () => {
    navigate(`/nfc/${deviceId}`);
  };

  return (
    <Box sx={{ mb: 2 }}>
      <Button
        variant="outlined"
        startIcon={<ArrowBack />}
        endIcon={<Nfc />}
        onClick={handleBack}
        sx={{
          borderColor: (theme) => theme.palette.mode === 'dark' 
            ? '#84DCC6' 
            : '#84DCC6',
          color: (theme) => theme.palette.mode === 'dark' 
            ? '#000' 
            : '#84DCC6',
          backgroundColor: (theme) => theme.palette.mode === 'dark'
            ? '#84DCC6'
            : 'rgba(132, 220, 198, 0.05)',
          borderWidth: '2px',
          borderStyle: 'solid',
          '&:hover': {
            backgroundColor: (theme) => theme.palette.mode === 'dark'
              ? '#6BC5A8'
              : 'rgba(132, 220, 198, 0.15)',
            borderColor: (theme) => theme.palette.mode === 'dark'
              ? '#6BC5A8'
              : '#6BC5A8',
            color: (theme) => theme.palette.mode === 'dark'
              ? '#000'
              : '#6BC5A8'
          },
          borderRadius: '20px',
          px: 3,
          py: 1,
          fontWeight: 600,
          transition: 'all 0.2s ease',
          // Sombra para mayor contraste
          boxShadow: (theme) => theme.palette.mode === 'dark'
            ? '0 2px 8px rgba(132, 220, 198, 0.3)'
            : '0 1px 3px rgba(0,0,0,0.1)'
        }}
      >
        {t('nfc.back_to_nfc_view')}
      </Button>
    </Box>
  );
};

export default BackToNfcButton;