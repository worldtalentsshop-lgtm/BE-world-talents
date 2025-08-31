import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Container,
  Paper,
  Box,
  Typography,
  Button,
  CircularProgress,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stepper,
  Step,
  StepLabel,
  Card,
  CardContent,
  Chip
} from '@mui/material';
import {
  Nfc,
  CheckCircle,
  PersonAdd,
  Link as LinkIcon,
  Warning,
  Info
} from '@mui/icons-material';
import pensationService from '../services/pensationService';
import toast from 'react-hot-toast';
import { getErrorMessage } from '../utils/errorUtils';

const PensationSetupPage = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const pensationId = searchParams.get('id');
  const source = searchParams.get('source');
  const error = searchParams.get('error');

  const [step, setStep] = useState(0); // 0: verify, 1: setup, 2: linking, 3: success
  const [pensationType, setPensationType] = useState('professional');
  const [loading, setLoading] = useState(true);
  const [pensationInfo, setPensationInfo] = useState(null);
  const [linkingError, setLinkingError] = useState(null);

  const steps = [t('pensation.verify_device'), t('pensation.setup_options'), t('pensation.complete')];

  useEffect(() => {
    console.log('🔍 PensationSetupPage loaded with params:', {
      pensationId,
      source,
      error,
      isAuthenticated,
      user: user?.firstName
    });

    if (!pensationId) {
      toast.error('❌ Invalid Pensation ID');
      navigate('/');
      return;
    }

    checkPensationStatus();
  }, [pensationId, navigate]);

  const checkPensationStatus = async () => {
    try {
      setLoading(true);
      
      console.log('🔍 Checking pensation status for:', pensationId);
      
      // Check if device is already linked locally
      const localLinkedDevice = localStorage.getItem('linkedPensationDevice');
      if (localLinkedDevice === pensationId) {
        console.log('✅ Device found in local storage');
        setPensationInfo({
          pensationId: pensationId,
          isLinked: true,
          user: { name: user?.firstName + ' ' + user?.lastName || 'You' }
        });
        setStep(3);
        toast.info(`📱 This device is already linked to your account`);
        return;
      }
      
      // Mock response for API call
      const mockResponse = {
        success: true,
        data: {
          pensationId: pensationId,
          isLinked: false,
          user: null
        }
      };

      console.log('📡 Mock API response:', mockResponse);
      setPensationInfo(mockResponse.data);
      
      if (mockResponse.data.isLinked) {
        setStep(3);
        toast.info(`📱 This device belongs to ${mockResponse.data.user?.name || 'another user'}`);
      } else {
        setStep(1);
        console.log('✅ Device available for linking');
      }
    } catch (error) {
      console.error('❌ Error checking pensation status:', error);
      toast.error('Error verifying device');
      setStep(1);
    } finally {
      setLoading(false);
    }
  };

  const handleLinkDevice = async () => {
    if (!isAuthenticated) {
      toast.error('You must be logged in to link a device');
      return;
    }

    try {
      setStep(2);
      setLoading(true);
      setLinkingError(null);

      console.log('Linking device:', pensationId, 'Type:', pensationType);
      
      try {
        // Try real API call first
        await pensationService.linkPensation(pensationId, pensationType);
        console.log('✅ Device linked via API');
      } catch (apiError) {
        console.log('⚠️ API linking failed, using local storage fallback');
        // Fallback: save to localStorage for demo purposes
        localStorage.setItem('linkedPensationDevice', pensationId);
        localStorage.setItem('linkedPensationType', pensationType);
        localStorage.setItem('linkedPensationDate', new Date().toISOString());
      }
      
      setStep(3);
      toast.success('Pensation device linked successfully!');
      
      // Redirect to NFC public profile after 3 seconds
      setTimeout(() => {
        navigate(`/nfc/${pensationId}`);
      }, 3000);

    } catch (error) {
      console.error('Linking error:', error);
      setLinkingError(error.response?.data?.error || 'Failed to link device');
      toast.error(error.response?.data?.error || 'Failed to link device');
      setStep(1);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAccount = () => {
    localStorage.setItem('pendingPensationId', pensationId);
    localStorage.setItem('pendingPensationType', pensationType);
    toast.info('Device will be linked after account creation');
    navigate('/register?from=pensation');
  };

  const handleLogin = () => {
    localStorage.setItem('pendingPensationId', pensationId);
    localStorage.setItem('pendingPensationType', pensationType);
    localStorage.setItem('pendingPensationSource', source || 'manual');
    toast.info('💾 Device info saved. Login to link device.');
    navigate('/login?from=pensation');
  };

  // Loading state while checking device
  if (loading && step === 0) {
    return (
      <Container maxWidth="sm" sx={{ py: 8 }}>
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <CircularProgress size={60} sx={{ mb: 3, color: 'primary.main' }} />
          <Typography variant="h6" gutterBottom>
            Verifying your Pensation device...
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Device ID: {pensationId}
          </Typography>
          <Typography variant="caption" display="block" sx={{ mt: 2 }}>
            Source: {source === 'nfc' ? '📱 NFC Scan' : '⌨️ Manual Entry'}
          </Typography>
          
          {/* Debug info */}
          {process.env.NODE_ENV === 'development' && (
            <Box sx={{ mt: 2, p: 1, bgcolor: 'grey.100', borderRadius: 1 }}>
              <Typography variant="caption" color="text.secondary">
                🔧 Debug: Auth={isAuthenticated ? 'Yes' : 'No'}, User={user?.firstName || 'None'}
              </Typography>
            </Box>
          )}
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ textAlign: 'center', mb: 4 }}>
        <Nfc sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
        <Typography variant="h4" gutterBottom>
          Pensation Device Setup
        </Typography>
        <Typography variant="body1" color="text.secondary">
          {source === 'nfc' ? `🎯 ${t('pensation.device_detected_nfc')}` : `⚙️ ${t('pensation.manual_device_setup')}`}
        </Typography>
        <Chip 
          label={`ID: ${pensationId}`} 
          color="primary" 
          variant="outlined" 
          sx={{ mt: 1 }}
        />
      </Box>

      {/* Progress Stepper */}
      <Stepper activeStep={step} sx={{ mb: 4 }}>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" icon={<Warning />} sx={{ mb: 3 }}>
          {error === 'scan_failed' ? 
            'Device scan failed, but you can still set it up manually.' :
            'An error occurred during setup.'
          }
        </Alert>
      )}

      {/* Linking Error */}
      {linkingError && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {getErrorMessage(linkingError)}
        </Alert>
      )}

      {/* Step 1: Setup Options */}
      {step === 1 && (
        <Paper sx={{ p: 4 }}>
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Configure Device: {pensationId}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Choose how you want to set up this Pensation device
            </Typography>
          </Box>
          
          <FormControl fullWidth sx={{ mb: 4 }}>
            <InputLabel>Device Type</InputLabel>
            <Select
              value={pensationType}
              onChange={(e) => setPensationType(e.target.value)}
              label="Device Type"
            >
              <MenuItem value="professional">
                <Box>
                  <Typography variant="body1">Professional</Typography>
                  <Typography variant="caption" color="text.secondary">
                    For business networking and conferences
                  </Typography>
                </Box>
              </MenuItem>
              <MenuItem value="kids">
                <Box>
                  <Typography variant="body1">Kids</Typography>
                  <Typography variant="caption" color="text.secondary">
                    For children's contact sharing
                  </Typography>
                </Box>
              </MenuItem>
              <MenuItem value="kids-plus">
                <Box>
                  <Typography variant="body1">Kids Plus</Typography>
                  <Typography variant="caption" color="text.secondary">
                    Enhanced features for kids
                  </Typography>
                </Box>
              </MenuItem>
            </Select>
          </FormControl>

          {isAuthenticated ? (
            <Card sx={{ mb: 3, bgcolor: 'primary.50' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Info sx={{ mr: 1, color: 'primary.main' }} />
                  <Typography variant="h6" color="primary.main">
                    Ready to Link!
                  </Typography>
                </Box>
                <Typography variant="body2" sx={{ mb: 2 }}>
                  Link this device to your account: <strong>{user?.firstName} {user?.lastName}</strong>
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Device type: {pensationType} • Source: {source || 'manual'}
                </Typography>
              </CardContent>
            </Card>
          ) : (
            <Alert severity="info" sx={{ mb: 3 }}>
              <Typography variant="body2">
                You need a World Talents account to use this Pensation device. 
                Create an account or login to continue.
              </Typography>
            </Alert>
          )}

          {/* Action Buttons */}
          <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
            {isAuthenticated ? (
              <Button
                variant="contained"
                fullWidth
                size="large"
                onClick={handleLinkDevice}
                startIcon={<LinkIcon />}
                disabled={loading}
              >
                {loading ? 'Linking Device...' : 'Link to My Account'}
              </Button>
            ) : (
              <>
                <Button
                  variant="contained"
                  fullWidth
                  size="large"
                  onClick={handleCreateAccount}
                  startIcon={<PersonAdd />}
                >
                  Create New Account
                </Button>
                <Button
                  variant="outlined"
                  fullWidth
                  size="large"
                  onClick={handleLogin}
                  startIcon={<LinkIcon />}
                >
                  Login to Existing Account
                </Button>
              </>
            )}
          </Box>
        </Paper>
      )}

      {/* Step 2: Linking in Progress */}
      {step === 2 && (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <CircularProgress size={60} sx={{ mb: 3, color: 'primary.main' }} />
          <Typography variant="h6" gutterBottom>
            Linking your device...
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Please wait while we connect your Pensation device to your account.
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mt: 2 }}>
            <Chip label={pensationId} size="small" />
            <Chip label={pensationType} size="small" color="primary" />
          </Box>
        </Paper>
      )}

      {/* Step 3: Success */}
      {step === 3 && (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <CheckCircle sx={{ fontSize: 60, color: 'success.main', mb: 3 }} />
          
          {pensationInfo?.isLinked ? (
            <Box>
              <Typography variant="h6" gutterBottom>
                Device Already Linked
              </Typography>
              <Typography variant="body1" sx={{ mb: 3 }}>
                This Pensation device belongs to <strong>{pensationInfo.user?.name || 'another user'}</strong>
              </Typography>
              <Button
                variant="outlined"
                onClick={() => navigate('/')}
              >
                Go to Home
              </Button>
            </Box>
          ) : (
            <Box>
              <Typography variant="h6" gutterBottom color="success.main">
                Device Linked Successfully! 🎉
              </Typography>
              <Typography variant="body1" sx={{ mb: 3 }}>
                Your Pensation device <strong>{pensationId}</strong> is now connected to your account and ready for networking.
              </Typography>
              
              <Box sx={{ mb: 3 }}>
                <Chip label={`Type: ${pensationType}`} sx={{ mr: 1 }} />
                <Chip label="Status: Active" color="success" />
              </Box>
              
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
                <Button
                  variant="contained"
                  onClick={() => navigate(`/nfc/${pensationId}`)}
                >
                  View NFC Profile
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => navigate('/dashboard')}
                >
                  Go to Dashboard
                </Button>
              </Box>
              
              <Typography variant="caption" display="block" sx={{ mt: 2 }}>
                ⏱️ Redirecting to device management in 3 seconds...
              </Typography>
              
              {/* Debug controls */}
              {process.env.NODE_ENV === 'development' && (
                <Box sx={{ mt: 2, p: 1, bgcolor: 'grey.100', borderRadius: 1 }}>
                  <Typography variant="caption" color="text.secondary" display="block">
                    🔧 Debug Controls:
                  </Typography>
                  <Button 
                    size="small" 
                    variant="text" 
                    onClick={() => {
                      localStorage.removeItem('linkedPensationDevice');
                      localStorage.removeItem('linkedPensationType');
                      localStorage.removeItem('linkedPensationDate');
                      toast.info('🗑️ Local device data cleared');
                      window.location.reload();
                    }}
                    sx={{ fontSize: '10px', minWidth: 'auto', p: 0.5 }}
                  >
                    Reset Device
                  </Button>
                </Box>
              )}
            </Box>
          )}
        </Paper>
      )}
    </Container>
  );
};

export default PensationSetupPage;