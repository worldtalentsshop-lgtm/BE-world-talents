import React from 'react';
import { Button, Box } from '@mui/material';
import { ArrowBack, Nfc } from '@mui/icons-material';
import { useNavigate, useSearchParams } from 'react-router-dom';

/**
 * Botón para volver a la vista NFC desde el perfil completo
 */
const BackToNfcButton = ({ pensationId }) => {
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
          borderColor: '#84DCC6',
          color: '#84DCC6',
          backgroundColor: 'transparent',
          '&:hover': {
            backgroundColor: 'rgba(132, 220, 198, 0.1)',
            borderColor: '#6BC5A8'
          },
          borderRadius: '20px',
          px: 3,
          py: 1
        }}
      >
        Volver a vista NFC
      </Button>
    </Box>
  );
};

export default BackToNfcButton;