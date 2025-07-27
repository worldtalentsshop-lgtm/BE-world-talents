import React from 'react';
import { Box, Typography, Chip, Fade } from '@mui/material';
import { Nfc, ChevronLeft } from '@mui/icons-material';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

/**
 * Componente que muestra información contextual cuando un usuario
 * accede a un perfil desde un escaneo NFC
 */
const NfcTransitionHeader = ({ userProfile, pensationId }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const fromNfc = searchParams.get('from') === 'nfc' || searchParams.get('fromNfc');

  if (!fromNfc) return null;

  return (
    <Fade in={true} timeout={500}>
      <Box
        sx={{
          backgroundColor: '#000',
          color: 'white',
          py: 2,
          px: 3,
          mb: 3,
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 2
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              backgroundColor: '#84DCC6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Nfc sx={{ fontSize: 20, color: '#000' }} />
          </Box>
          <Box>
            <Typography variant="body1" sx={{ fontWeight: 600, mb: 0.5 }}>
              {t('nfc.connected_via')}
            </Typography>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)' }}>
              {pensationId && `${t('nfc.device')}: ${pensationId}`}
            </Typography>
          </Box>
        </Box>

        <Chip
          label={t('nfc.full_profile')}
          sx={{
            backgroundColor: '#84DCC6',
            color: '#000',
            fontWeight: 'bold',
            '& .MuiChip-label': {
              px: 2
            }
          }}
        />
      </Box>
    </Fade>
  );
};

export default NfcTransitionHeader;