import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { API_URL } from '../config/api';
import {
  Box,
  Typography,
  Button,
  CircularProgress,
  Card,
  CardContent,
  Avatar,
  Chip,
  Divider,
  Container,
  Paper
} from '@mui/material';
import {
  Business,
  LocationOn,
  ConnectWithoutContact,
  PersonAdd,
  Nfc,
} from '@mui/icons-material';
import toast from 'react-hot-toast';
import pensationService from '../services/pensationService';
import DeviceTemplateDisplay from './common/DeviceTemplateDisplay';

const PublicProfileCard = ({ user, pensationId, isAuthenticated, currentUser }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPublicProfile();
  }, [user.externalId || user.id]); // Usar external_id como dependencia principal

  const fetchPublicProfile = async () => {
    try {
      const userId = user.externalId || user.id; // Preferir external_id
      console.log('🔍 Fetching public profile for user:', userId);
      const response = await fetch(`${API_URL}/profiles/${userId}`);
      if (response.ok) {
        const data = await response.json();
        console.log('👤 Public profile data:', data.data);
        setProfileData(data.data);
      } else {
        console.error('Failed to fetch profile:', response.status);
      }
    } catch (error) {
      console.error('Error fetching public profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async () => {
    if (!isAuthenticated) {
      toast.error(t('profile.login_to_connect'));
      navigate('/login?from=pensation');
      return;
    }
    
    try {
      // Send connection request via API
      const response = await fetch(`${API_URL}/contacts/request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          contactId: user.id,
          connectionType: 'professional',
          notes: `Connected via Pensation device ${pensationId}`
        })
      });
      
      const data = await response.json();
      
      if (response.ok) {
        toast.success(t('profile.connection_request_sent', { name: user.name }));
        
        // Registrar interacción de Pensation
        try {
          await pensationService.exchangeContacts(
            user.id, 
            'web-profile', 
            { 
              pensationId, 
              source: 'profile_card',
              timestamp: new Date().toISOString()
            }
          );
          console.log('Pensation interaction recorded successfully');
        } catch (interactionError) {
          console.warn('Failed to record pensation interaction:', interactionError);
          // No mostrar error al usuario, es secundario
        }
      } else {
        // Manejar errores tanto string como object
        const errorMessage = typeof data.error === 'string' 
          ? data.error 
          : data.error?.message || data.message || 'Failed to send connection request';
        toast.error(errorMessage);
      }
    } catch (error) {
      console.error('Error sending connection request:', error);
      const errorMessage = error.message || 'Failed to send connection request';
      toast.error(errorMessage);
    }
  };

  const handleViewFullProfile = () => {
    if (isAuthenticated) {
      navigate(`/profile/${user.externalId || user.id}?from=nfc&pensationId=${pensationId}`);

    } else {
      navigate(`/register?from=nfc&pensationId=${pensationId}`);
    }
  };

  if (loading) {
    return <CircularProgress />;
  }

  return (
    <DeviceTemplateDisplay deviceId={pensationId}>
      <Box sx={{ 
        height: '40vh',
        backgroundColor: '#000000ff',
        color: 'white',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Contenido principal centrado */}
        <Box sx={{ 
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          px: 3,
          textAlign: 'center'
        }}>
          {/* Foto de perfil grande */}
          <Box sx={{ mb: 2 }}>
            <Avatar 
              src={profileData?.profilePicture || user.profilePicture}
              sx={{ 
                width: 120, 
                height: 120, 
                mx: 'auto',
                border: '3px solid #84DCC6',
                bgcolor: '#84DCC6',
                fontSize: 40,
                fontWeight: 'bold',
                color: '#000'
              }}
            >
              {!profileData?.profilePicture && !user.profilePicture && 
                user.name.split(' ').map(n => n[0]).join('')
              }
            </Avatar>
          </Box>
          
          {/* Nombre del usuario */}
          <Typography 
            variant="h3" 
            sx={{ 
              fontWeight: 'bold',
              mb: 3,
              fontSize: { xs: '1rem', md: '1.3rem' },
              letterSpacing: '0.02em'
            }}
          >
            {user.name}
          </Typography>

          {/* Información adicional */}
          {profileData?.title && (
            <Typography 
              variant="h6" 
              sx={{ 
                color: 'rgba(255,255,255,0.8)',
                mb: 1,
                fontWeight: 400
              }}
            >
              {profileData.title}
            </Typography>
          )}

          {profileData?.company && (
            <Typography 
              variant="body1" 
              sx={{ 
                color: 'rgba(255,255,255,0.7)',
                mb: 1,
                fontWeight: 300
              }}
            >
              {profileData.company}
            </Typography>
          )}

          {/* Botones de acción */}
          <Box sx={{ mb: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5 }}>
            {/* Botón principal verde - siempre visible */}
            <Button
              variant="contained"
              size="large"
              onClick={handleViewFullProfile}
              startIcon={<ConnectWithoutContact />}
              sx={{
                backgroundColor: '#84DCC6',
                color: '#000',
                fontWeight: 'bold',
                py: 0.5,
                px: 6,
                borderRadius: '50px',
                fontSize: '1rem',
                width: '280px',
                '&:hover': {
                  backgroundColor: '#6BC5A8'
                }
              }}

            >
              {isAuthenticated ? t('profile.view_full_profile') : t('profile.register_for_you_profile_access')}
            </Button>

            {/* Botón secundario - solo para usuarios no autenticados */}
            {!isAuthenticated && (
              <Button
                variant="text"
                onClick={handleConnect}
                sx={{
                  color: 'rgba(255,255,255,0.7)',
                  textDecoration: 'underline',
                  '&:hover': {
                    color: 'white',
                    backgroundColor: 'transparent'
                  }
                }}
              >
                {t('profile.already_have_account')}
              </Button>
            )}
            
          </Box>
        </Box>

        {/* Marca/empresa en la parte inferior */}
        {/* <Box sx={{ 
          pb: 4,
          px: 3,
          display: 'flex',
          justifyContent: 'center'
        }}>
          <Box sx={{
            backgroundColor: 'rgba(255,255,255,0.1)',
            borderRadius: '20px',
            p: 3,
            maxWidth: '300px',
            width: '100%',
            textAlign: 'center',
            border: '1px solid rgba(255,255,255,0.2)'
          }}>
            <Box sx={{
              width: '100%',
              height: '60px',
              backgroundColor: 'rgba(255,255,255,0.9)',
              borderRadius: '15px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 2,
              overflow: 'hidden'
            }}>
              <Typography 
                sx={{ 
                  color: '#000',
                  fontStyle: 'italic',
                  fontWeight: 'bold',
                  fontSize: '1.2rem'
                }}
              >
                {getBrandInfo().name}
              </Typography>
            </Box>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)' }}>
              {getBrandInfo().subtitle}
            </Typography>
            <Box sx={{
              mt: 2,
              height: '40px',
              backgroundColor: 'rgba(255,255,255,0.1)',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
                {getBrandInfo().logo} Imagen del vehículo
              </Typography>
            </Box>
          </Box>
        </Box> */}
      </Box>
    </DeviceTemplateDisplay>
  );
};

export default PublicProfileCard;