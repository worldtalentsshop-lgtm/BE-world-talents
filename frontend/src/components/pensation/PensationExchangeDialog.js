import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  CircularProgress,
  Alert,
  FormControlLabel,
  Switch
} from '@mui/material';
import { Nfc, Person, Share } from '@mui/icons-material';
import pensationService from '../../services/pensationService';
import toast from 'react-hot-toast';
const PensationExchangeDialog = ({ 
  open, 
  onClose, 
  targetUser = null, 
  mode = 'contact_exchange' // 'contact_exchange', 'profile_share', 'event_checkin'
}) => {
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('ready'); // 'ready', 'connecting', 'success', 'error'
  const [includeLocation, setIncludeLocation] = useState(true);

  const getLocationIfEnabled = () => {
    if (!includeLocation) return null;
    
    return new Promise((resolve) => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            resolve({
              latitude: position.coords.latitude,
              longitude: position.coords.longitude
            });
          },
          () => resolve(null)
        );
      } else {
        resolve(null);
      }
    });
  };

  const handleExchange = async () => {
    setLoading(true);
    setStep('connecting');

    try {
      const currentLocation = await getLocationIfEnabled();
      
      let response;
      switch (mode) {
        case 'contact_exchange':
          response = await pensationService.exchangeContacts(
            targetUser?.id, 
            currentLocation,
            { exchangedWith: targetUser?.firstName + ' ' + targetUser?.lastName }
          );
          break;
        case 'profile_share':
          response = await pensationService.shareProfile(targetUser?.id, currentLocation);
          break;
        default:
          throw new Error('Invalid exchange mode');
      }

      setStep('success');
      toast.success(`${mode.replace('_', ' ')} successful!`);
      
      setTimeout(() => {
        onClose();
        setStep('ready');
      }, 2000);

    } catch (error) {
      setStep('error');
      toast.error(error.response?.data?.error || 'Exchange failed');
    } finally {
      setLoading(false);
    }
  };

  const getModeInfo = () => {
    switch (mode) {
      case 'contact_exchange':
        return {
          title: 'Exchange Contacts',
          description: 'Share your contact information and receive theirs',
          icon: <Person fontSize="large" />
        };
      case 'profile_share':
        return {
          title: 'Share Profile',
          description: 'Share your professional profile',
          icon: <Share fontSize="large" />
        };
      default:
        return {
          title: 'Pensation Exchange',
          description: 'Exchange information via Pensation',
          icon: <Nfc fontSize="large" />
        };
    }
  };

  const modeInfo = getModeInfo();

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Nfc color="primary" />
          {modeInfo.title}
        </Box>
      </DialogTitle>
      
      <DialogContent>
        <Box sx={{ textAlign: 'center', py: 3 }}>
          {step === 'ready' && (
            <>
              <Box sx={{ mb: 3 }}>
                {modeInfo.icon}
              </Box>
              <Typography variant="h6" gutterBottom>
                {targetUser ? `With ${targetUser.firstName} ${targetUser.lastName}` : 'Ready to Exchange'}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                {modeInfo.description}
              </Typography>
              
              <FormControlLabel
                control={
                  <Switch
                    checked={includeLocation}
                    onChange={(e) => setIncludeLocation(e.target.checked)}
                  />
                }
                label="Include location data"
                sx={{ mb: 2 }}
              />
              
              <Alert severity="info" sx={{ mt: 2, textAlign: 'left' }}>
                <Typography variant="body2">
                  Make sure both devices have NFC enabled and are close to each other.
                </Typography>
              </Alert>
            </>
          )}

          {step === 'connecting' && (
            <>
              <CircularProgress size={60} sx={{ mb: 3 }} />
              <Typography variant="h6" gutterBottom>
                Connecting...
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Hold your Pensation device near the other device
              </Typography>
            </>
          )}

          {step === 'success' && (
            <>
              <Box sx={{ color: 'success.main', mb: 3, fontSize: '3rem' }}>
                ✓
              </Box>
              <Typography variant="h6" gutterBottom color="success.main">
                Success!
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {modeInfo.title} completed successfully
              </Typography>
            </>
          )}

          {step === 'error' && (
            <>
              <Box sx={{ color: 'error.main', mb: 3, fontSize: '3rem' }}>
                ✗
              </Box>
              <Typography variant="h6" gutterBottom color="error.main">
                Connection Failed
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Please try again or check your device connection
              </Typography>
            </>
          )}
        </Box>
      </DialogContent>
      
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          {step === 'success' ? 'Close' : 'Cancel'}
        </Button>
        {step === 'ready' && (
          <Button 
            variant="contained" 
            onClick={handleExchange}
            disabled={loading}
            startIcon={<Nfc />}
          >
            Start Exchange
          </Button>
        )}
        {step === 'error' && (
          <Button 
            variant="contained" 
            onClick={handleExchange}
            disabled={loading}
          >
            Try Again
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default PensationExchangeDialog;
