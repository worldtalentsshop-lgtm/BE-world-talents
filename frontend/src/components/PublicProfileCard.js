import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
      toast.error('Please login to connect with this person');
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
        toast.success(`Connection request sent to ${user.name}!`);
        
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
    navigate(`/profile/${user.externalId || user.id}`);
  };

  if (loading) {
    return <CircularProgress />;
  }

  return (
    <DeviceTemplateDisplay deviceId={pensationId}>
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
          <Nfc sx={{ fontSize: 24, mr: 1, color: 'primary.main' }} />
          <Typography variant="h5" color="primary">
            Professional Profile
          </Typography>
        </Box>
        
        <Card sx={{ maxWidth: 500, mx: 'auto', mt: 2 }}>
          <CardContent sx={{ textAlign: 'center' }}>
            <Avatar 
              sx={{ 
                width: 80, 
                height: 80, 
                mx: 'auto', 
                mb: 2,
                bgcolor: 'primary.main',
                fontSize: 32
              }}
            >
              {user.name.split(' ').map(n => n[0]).join('')}
            </Avatar>
            
            <Typography variant="h5" gutterBottom>
              {user.name}
            </Typography>
            
            {profileData?.title && (
              <Typography variant="subtitle1" color="text.secondary" gutterBottom>
                {profileData.title}
              </Typography>
            )}
            
            {profileData?.company && (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 1 }}>
                <Business sx={{ fontSize: 16, mr: 1 }} />
                <Typography variant="body2">{profileData.company}</Typography>
              </Box>
            )}
            
            {profileData?.location && (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
                <LocationOn sx={{ fontSize: 16, mr: 1 }} />
                <Typography variant="body2">{profileData.location}</Typography>
              </Box>
            )}
            
            {profileData?.bio && (
              <Typography variant="body2" sx={{ mb: 2, fontStyle: 'italic' }}>
                "{profileData.bio}"
              </Typography>
            )}
            
            {profileData?.skills && profileData.skills.length > 0 && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" gutterBottom>Skills</Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, justifyContent: 'center' }}>
                  {(() => {
                    try {
                      const skillsArray = Array.isArray(profileData.skills) 
                        ? profileData.skills 
                        : JSON.parse(profileData.skills || '[]');
                      return Array.isArray(skillsArray) ? skillsArray : [];
                    } catch (e) {
                      return [];
                    }
                  })()
                    .slice(0, 6).map((skill, index) => (
                    <Chip 
                      key={index} 
                      label={typeof skill === 'string' ? skill : String(skill)} 
                      size="small" 
                      variant="outlined"
                      color="primary"
                    />
                  ))}
                </Box>
              </Box>
            )}
            
            <Divider sx={{ my: 2 }} />
            
            <Box sx={{ 
              bgcolor: 'primary.main', 
              color: 'primary.contrastText', 
              py: 1, 
              px: 2, 
              borderRadius: 1,
              mb: 2
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Nfc sx={{ fontSize: 16, mr: 1 }} />
                <Typography variant="caption" fontWeight="bold">
                  Connected via Pensation: {pensationId}
                </Typography>
              </Box>
            </Box>
            
            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', mt: 2 }}>
              {isAuthenticated ? (
                <>
                  <Button
                    variant="contained"
                    size="small"
                    onClick={handleConnect}
                    startIcon={<ConnectWithoutContact />}
                  >
                    Connect
                  </Button>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={handleViewFullProfile}
                  >
                    View Full Profile
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="contained"
                    size="small"
                    onClick={() => navigate('/login?from=pensation')}
                    startIcon={<PersonAdd />}
                  >
                    Login to Connect
                  </Button>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={handleViewFullProfile}
                  >
                    View Profile
                  </Button>
                </>
              )}
            </Box>
          </CardContent>
        </Card>
      </Box>
    </DeviceTemplateDisplay>
  );
};

export default PublicProfileCard;