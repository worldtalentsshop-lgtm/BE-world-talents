import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { API_ENDPOINTS } from '../config/globalApiConfig';
import { API_BASE_URL, API_URL } from '../config/api';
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
} from '@mui/material';
import {
  Nfc,
  CheckCircle,
  PersonAdd,
  Link as LinkIcon,
} from '@mui/icons-material';
import toast from 'react-hot-toast';
import PublicProfileCard from '../components/PublicProfileCard';
import WorldTalentsLogo from '../components/common/WorldTalentsLogo';

const CleanPensationSetupPage = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const { id: urlPensationId } = useParams(); // Para ruta /nfc/:id
  const navigate = useNavigate();

  // Obtener pensationId de params URL o query params
  const pensationId = urlPensationId || searchParams.get('id');
  const source = searchParams.get('source') || 'nfc';
  const error = searchParams.get('error');

  const [step, setStep] = useState(0);
  const [pensationType, setPensationType] = useState('professional');
  const [loading, setLoading] = useState(true);
  const [pensationInfo, setPensationInfo] = useState(null);
  const [isMyDevice, setIsMyDevice] = useState(false);

  const steps = [t('pensation.verify_device'), t('pensation.choose_action'), t('pensation.complete_setup')];

  // IGNORE REDUX - Check auth status directly from API
  const [authState, setAuthState] = useState({
    isAuthenticated: false,
    user: null,
    loading: true
  });

  useEffect(() => {
    checkRealAuthStatus();
  }, []);

  const checkRealAuthStatus = async () => {
    const token = localStorage.getItem('token');
    
    if (!token) {
      setAuthState({
        isAuthenticated: false,
        user: null,
        loading: false
      });
      return;
    }

    try {
      const response = await fetch(API_ENDPOINTS.AUTH_ME, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setAuthState({
          isAuthenticated: true,
          user: data.data,
          loading: false
        });
      } else {
        // Invalid token
        localStorage.removeItem('token');
        setAuthState({
          isAuthenticated: false,
          user: null,
          loading: false
        });
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      localStorage.removeItem('token');
      setAuthState({
        isAuthenticated: false,
        user: null,
        loading: false
      });
    }
  };

  useEffect(() => {
    if (!pensationId) {
      toast.error('Invalid Pensation ID');
      navigate('/');
      return;
    }

    if (!authState.loading) {
      checkPensationStatus();
    }
  }, [pensationId, authState.loading]);

  const checkPensationStatus = async () => {
    try {
      setLoading(true);
      // Use environment variable for NFC endpoints
      const response = await fetch(`${API_BASE_URL}/nfc/api/${pensationId}`);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('Pensation API Response:', data);
      
      // Validate response structure
      if (!data.success || !data.data) {
        throw new Error('Invalid API response structure');
      }
      
      setPensationInfo(data.data);
      
      if (data.data.isLinked && data.data.user) {
        setStep(3);
        
        // Determine what to show based on authentication and ownership
        const isOwner = authState.isAuthenticated && 
                       authState.user && 
                       authState.user.id === data.data.user.id;
        
        setIsMyDevice(isOwner);
        
        console.log('🔍 Device ownership check:', {
          isAuthenticated: authState.isAuthenticated,
          currentUserId: authState.user?.id,
          deviceOwnerUserId: data.data.user.id,
          isMyDevice: isOwner
        });
        
        if (isOwner) {
          toast.success(`Welcome back! This is your device.`);
        } else {
          toast.success(`Found ${data.data.user.name}'s profile`);
        }
      } else {
        setStep(1);
      }
    } catch (error) {
      console.error('Error checking pensation status:', error);
      toast.error(`Error verifying device: ${error.message}`);
      setStep(1);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAccount = () => {
    localStorage.setItem('pendingPensationId', pensationId);
    localStorage.setItem('pendingPensationType', pensationType);
    navigate('/register?from=pensation');
  };

  const handleLogin = () => {
    localStorage.setItem('pendingPensationId', pensationId);
    localStorage.setItem('pendingPensationType', pensationType);
    navigate('/login?from=pensation');
  };

  const handleLinkDevice = async () => {
    try {
      setStep(2);
      setLoading(true);

      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/pensation/link`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          pensationId,
          pensationType
        })
      });

      if (response.ok) {
        setStep(3);
        toast.success('Pensation device linked successfully!');
        
        // Clear any cached data and redirect
        localStorage.removeItem('pendingPensationId');
        localStorage.removeItem('pendingPensationType');
        
        setTimeout(() => {
          navigate('/pensation');
          window.location.reload(); // Force refresh to update pensation status
        }, 2000);
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || 'Failed to link device');
        setStep(1);
      }
    } catch (error) {
      toast.error('Failed to link device');
      setStep(1);
    } finally {
      setLoading(false);
    }
  };

  if (authState.loading || (loading && step === 0)) {
    return (
      <Container maxWidth="sm" sx={{ py: 8 }}>
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <CircularProgress size={60} sx={{ mb: 3 }} />
          <Typography variant="h6" gutterBottom>
            {authState.loading ? 'Checking authentication...' : 'Verifying your Pensation device...'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            ID: {pensationId}
          </Typography>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ textAlign: 'center', mb: 4 }}>
        <WorldTalentsLogo 
          size="large"
          showGlow={true}
          style={{ marginBottom: '16px' }}
        />
        <Nfc sx={{ fontSize: 40, color: 'primary.main', mb: 2 }} />
        <Typography variant="h4" gutterBottom>
          Pensation Device Setup
        </Typography>
        <Typography variant="body1" color="text.secondary">
          {source === 'nfc' ? t('pensation.device_detected_nfc') : t('pensation.manual_device_setup')}
        </Typography>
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
        <Alert severity="error" sx={{ mb: 3 }}>
          {error === 'scan_failed' ? 
            'Device scan failed, but you can still set it up manually.' :
            'An error occurred during setup.'
          }
        </Alert>
      )}

      {/* Debug Info */}
      <Alert severity="info" sx={{ mb: 3 }}>
        <Typography variant="body2">
          Auth Status: {authState.isAuthenticated ? 'Authenticated' : 'Not Authenticated'} | 
          User: {authState.user ? `${authState.user.firstName} ${authState.user.lastName}` : 'None'}
        </Typography>
      </Alert>

      {/* Step 1: Choose Action */}
      {step === 1 && (
        <Paper sx={{ p: 4 }}>
          <Typography variant="h6" gutterBottom>
            Device ID: {pensationId}
          </Typography>
          
          <FormControl fullWidth sx={{ mb: 3 }}>
            <InputLabel>Device Type</InputLabel>
            <Select
              value={pensationType}
              onChange={(e) => setPensationType(e.target.value)}
              label="Device Type"
            >
              <MenuItem value="professional">Professional</MenuItem>
              <MenuItem value="kids">Kids</MenuItem>
              <MenuItem value="kids-plus">Kids Plus</MenuItem>
            </Select>
          </FormControl>

          {authState.isAuthenticated && authState.user ? (
            <Box>
              <Alert severity="info" sx={{ mb: 3 }}>
                <Typography variant="body2">
                  Link this device to your account: {authState.user.firstName} {authState.user.lastName}
                </Typography>
              </Alert>
              <Button
                variant="contained"
                fullWidth
                size="large"
                onClick={handleLinkDevice}
                startIcon={<LinkIcon />}
                disabled={loading}
              >
                {loading ? 'Linking...' : 'Link to My Account'}
              </Button>
            </Box>
          ) : (
            <Box>
              <Typography variant="body1" sx={{ mb: 3 }}>
                To use this Pensation device, you need a World Talents account:
              </Typography>
              
              <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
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
              </Box>
            </Box>
          )}
        </Paper>
      )}

      {/* Step 2: Linking in Progress */}
      {step === 2 && (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <CircularProgress size={60} sx={{ mb: 3 }} />
          <Typography variant="h6" gutterBottom>
            Linking your device...
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Please wait while we connect your Pensation device to your account.
          </Typography>
        </Paper>
      )}

      {/* Step 3: Success or Already Linked */}
      {step === 3 && (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <CheckCircle sx={{ fontSize: 60, color: 'success.main', mb: 3 }} />
          
          {pensationInfo?.isLinked ? (
            <Box>
              {isMyDevice ? (
                // Case 2: My Device - Show Private Profile Options
                <Box>
                  <Typography variant="h6" gutterBottom color="success.main">
                    Welcome Back!
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 3 }}>
                    This is your Pensation device <strong>{pensationInfo.pensationId}</strong>
                  </Typography>
                  
                  {/* Shareable Link Section */}
                  <Box sx={{ 
                    bgcolor: 'grey.100', 
                    p: 2, 
                    borderRadius: 1, 
                    mb: 3,
                    border: '1px dashed',
                    borderColor: 'primary.main'
                  }}>
                    <Typography variant="subtitle2" gutterBottom color="primary">
                      📤 Share Your Professional Profile
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      Anyone can scan your device or visit this link to see your professional profile:
                    </Typography>
                    <Box sx={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      bgcolor: 'white', 
                      p: 1, 
                      borderRadius: 1,
                      border: '1px solid',
                      borderColor: 'grey.300'
                    }}>
                      <Typography 
                        variant="body2" 
                        sx={{ 
                          flex: 1, 
                          fontFamily: 'monospace',
                          fontSize: '0.75rem',
                          wordBreak: 'break-all'
                        }}
                      >
                        {window.location.href}
                      </Typography>
                      <Button
                        size="small"
                        onClick={() => {
                          navigator.clipboard.writeText(window.location.href);
                          toast.success('Link copied to clipboard!');
                        }}
                        sx={{ ml: 1, minWidth: 'auto' }}
                      >
                        📋 Copy
                      </Button>
                    </Box>
                  </Box>
                  
                  <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
                    <Button
                      variant="contained"
                      onClick={() => navigate('/pensation')}
                      startIcon={<LinkIcon />}
                    >
                      Manage My Device
                    </Button>
                    <Button
                      variant="outlined"
                      onClick={() => navigate('/profile')}
                    >
                      Edit My Profile
                    </Button>
                  </Box>
                </Box>
              ) : (
                // Case 1 & 3: Other's Device or No Session - Show Public Profile
                <PublicProfileCard 
                  user={pensationInfo.user}
                  pensationId={pensationInfo.pensationId}
                  isAuthenticated={authState.isAuthenticated}
                  currentUser={authState.user}
                />
              )}
            </Box>
          ) : (
            <Box>
              <Typography variant="h6" gutterBottom color="success.main">
                Device Linked Successfully!
              </Typography>
              <Typography variant="body1" sx={{ mb: 3 }}>
                Your Pensation device is now connected to your account and ready for networking.
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
                <Button
                  variant="contained"
                  onClick={() => navigate('/pensation')}
                >
                  Manage Device
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => navigate('/dashboard')}
                >
                  Go to Dashboard
                </Button>
              </Box>
            </Box>
          )}
        </Paper>
      )}
    </Container>
  );
};

export default CleanPensationSetupPage;