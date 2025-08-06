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
  useTheme,
} from '@mui/material';
import {
  Nfc,
  CheckCircle,
  PersonAdd,
  Link as LinkIcon,
  ConnectWithoutContact,
} from '@mui/icons-material';
import toast from 'react-hot-toast';
import PublicProfileCard from '../components/PublicProfileCard';
import WorldTalentsLogo from '../components/common/WorldTalentsLogo';
import DeviceTemplateDisplay from '../components/common/DeviceTemplateDisplay';

const CleanPensationSetupPage = () => {
  const { t } = useTranslation();
  const theme = useTheme(); // Para acceder a theme.palette.mode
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

  // Helper function to get brand/company info from device
  const getBrandInfo = () => {
    // Default fallback
    const defaultBrand = {
      name: 'Autos del Sur',
      subtitle: 'Concesionario Oficial Ford',
      logo: '🚗'
    };

    // If we have pensation info with template or brand data, use it
    if (pensationInfo?.templateInfo?.brandName) {
      return {
        name: pensationInfo.templateInfo.brandName,
        subtitle: pensationInfo.templateInfo.brandSubtitle || '',
        logo: pensationInfo.templateInfo.brandLogo || '🏢'
      };
    }

    return defaultBrand;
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

  // 🧠 Wrapper Inteligente: Solo usar DeviceTemplateDisplay cuando sea necesario
  // PublicProfileCard (step 3 + !isMyDevice) ya tiene su propio template
  const needsTemplate = step !== 3 || isMyDevice;
  const WrapperComponent = needsTemplate ? DeviceTemplateDisplay : React.Fragment;
  const wrapperProps = needsTemplate ? { deviceId: pensationId } : {};

  if (authState.loading || (loading && step === 0)) {
    return (
      <DeviceTemplateDisplay deviceId={pensationId}>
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
      </DeviceTemplateDisplay>
    );
  }

  return (
    <WrapperComponent {...wrapperProps}>
      <Box sx={{ 
        minHeight: '100vh',
        backgroundColor: 'transparent',
        ...(step === 1 && { 
          p: 0, 
          m: 0,
          overflow: 'hidden'
        }),
        ...((step === 3 && !isMyDevice) && {
          // Para PublicProfileCard, eliminar padding y margin también del viewport
          p: 0,
          m: 0,
          overflow: 'hidden'
        })
      }}>
      <Container 
        maxWidth={step === 1 ? false : "md"} 
        sx={{ 
          ...(step === 1 ? { 
            p: 0, 
            maxWidth: 'none'
          } : (step === 3 && !isMyDevice) ? {
            // Para PublicProfileCard en step 3, eliminar padding también  
            p: 0,
            backgroundColor: 'transparent',
            maxWidth: 'none'
          } : { 
            py: 4 
          })
        }}
    >
      {/* Header */}
      {/* <Box sx={{ textAlign: 'center', mb: 4 }}>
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
      </Box> */}

      {/* Progress Stepper */}
      {/* <Stepper activeStep={step} sx={{ mb: 4 }}>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper> */}

      {/* Error Alert */}
      {/* {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error === 'scan_failed' ? 
            'Device scan failed, but you can still set it up manually.' :
            'An error occurred during setup.'
          }
        </Alert>
      )} */}

      {/* Debug Info */}
      {/* <Alert severity="info" sx={{ mb: 3 }}>
        <Typography variant="body2">
          Auth Status: {authState.isAuthenticated ? 'Authenticated' : 'Not Authenticated'} | 
          User: {authState.user ? `${authState.user.firstName} ${authState.user.lastName}` : 'None'}
        </Typography>
      </Alert> */}

      {/* Step 1: Choose Action */}
      {step === 1 && (
        <Box sx={{ 
          minHeight: '100vh',
          backgroundColor: '#000',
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
            {/* Logo de World Talents */}
            <Box sx={{ mb: 6, position: 'relative' }}>
              {/* Logo principal destacado con efectos similares a HomePage */}
              <Box
                sx={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  p: 4,
                  borderRadius: '50%',
                  bgcolor: `${theme.palette.primary.main}15`, // Fondo semitransparente verde
                  border: `3px solid ${theme.palette.primary.main}40`, // Border verde semitransparente
                  boxShadow: `0 0 40px ${theme.palette.primary.main}30, 0 0 80px ${theme.palette.primary.main}20`, // Glow verde
                  backdropFilter: 'blur(10px)',
                  animation: 'logoFloat 6s ease-in-out infinite',
                  mb: 3,
                  mx: 'auto',
                  width: 'fit-content',
                  '@keyframes logoFloat': {
                    '0%, 100%': { transform: 'translateY(0px)' },
                    '50%': { transform: 'translateY(-10px)' }
                  },
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: '-10px',
                    left: '-10px',
                    right: '-10px',
                    bottom: '-10px',
                    borderRadius: '50%',
                    background: `conic-gradient(from 0deg, ${theme.palette.primary.main}30, transparent, ${theme.palette.primary.main}30)`,
                    animation: 'logoRotate 20s linear infinite',
                    zIndex: -1
                  },
                  '@keyframes logoRotate': {
                    '0%': { transform: 'rotate(0deg)' },
                    '100%': { transform: 'rotate(360deg)' }
                  }
                }}
              >
                <WorldTalentsLogo 
                  size="xlarge"
                  showGlow={false} // Los efectos ya están en el contenedor
                  style={{
                    maxWidth: '200px',
                    maxHeight: '200px',
                    filter: 'brightness(1.1) contrast(1.1)', // Más brillante en fondo negro
                  }}
                />
              </Box>
              
              {/* Partículas decorativas para fondo negro */}
              {[...Array(8)].map((_, i) => (
                <Box
                  key={i}
                  sx={{
                    position: 'absolute',
                    width: '4px',
                    height: '4px',
                    borderRadius: '50%',
                    bgcolor: theme.palette.primary.main,
                    opacity: 0.6,
                    animation: `particle${i} ${4 + i}s ease-in-out infinite`,
                    transform: `rotate(${i * 45}deg) translateX(120px)`,
                    [`@keyframes particle${i}`]: {
                      '0%, 100%': { 
                        opacity: 0.3,
                        transform: `rotate(${i * 45}deg) translateX(120px) scale(0.5)`
                      },
                      '50%': { 
                        opacity: 0.8,
                        transform: `rotate(${i * 45}deg) translateX(140px) scale(1)`
                      }
                    }
                  }}
                />
              ))}
              
              
            </Box>

            {/* Mensaje principal */}
            <Typography 
              variant="h2" 
              sx={{ 
                fontFamily: theme.typography.fontFamily, // Usar la fontFamily del tema directamente
                fontWeight: 700, 
                mb: 6,
                maxWidth: '500px',
                lineHeight: 1.2,
                textAlign: 'center',
                letterSpacing: '-0.02em',
                fontSize: { xs: '1.75rem', md: '2rem' }
              }}
            >
              {t('profile.present_yourself_digital')}
            </Typography>

            {/* Pasos con checkmarks */}
            <Box sx={{ mb: 6, maxWidth: '350px' }}>
              {/* <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, justifyContent: 'flex-start' }}>
                <CheckCircle sx={{ color: '#84DCC6', mr: 2, fontSize: 28 }} />
                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                  {t('pensation.verify_device')}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, justifyContent: 'flex-start' }}>
                <CheckCircle sx={{ color: '#84DCC6', mr: 2, fontSize: 28 }} />
                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                  {t('pensation.choose_action')}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, justifyContent: 'flex-start' }}>
                <CheckCircle sx={{ color: '#84DCC6', mr: 2, fontSize: 28 }} />
                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                  {t('pensation.complete_setup')}
                </Typography>
              </Box> */}
            </Box>

            {/* Botón principal de registro */}
            {authState.isAuthenticated && authState.user ? (
              <Button
                variant="contained"
                size="large"
                onClick={handleLinkDevice}
                disabled={loading}
                sx={{
                  backgroundColor: '#84DCC6',
                  color: '#000',
                  fontFamily: theme.typography.fontFamily, // Usar la fontFamily del tema directamente
                  fontWeight: 600,
                  textTransform: 'none',
                  py: 2,
                  px: 6,
                  borderRadius: '50px',
                  fontSize: '1.1rem',
                  '&:hover': {
                    backgroundColor: '#6BC5A8'
                  },
                  mb: 2
                }}
              >
                {loading ? t('pensation.linking_device') : t('profile.link_to_my_account')}
              </Button>
            ) : (
              <Button
                variant="contained"
                size="large"
                onClick={handleCreateAccount}
                startIcon={<ConnectWithoutContact />}                
                sx={{
                  backgroundColor: '#84DCC6',
                  color: '#000',
                  fontFamily: theme.typography.fontFamily, // Usar la fontFamily del tema directamente
                  fontWeight: 600,
                  textTransform: 'none',
                  py: 2,
                  px: 6,
                  borderRadius: '50px',
                  fontSize: '1.1rem',
                  '&:hover': {
                    backgroundColor: '#6BC5A8'
                  },
                  mb: 2
                }}
              >
                {t('profile.register_for_your_profile_access')}
              </Button>
            )}

            {!authState.isAuthenticated && (
              <Button
                variant="text"
                onClick={handleLogin}
                sx={{
                  color: 'rgba(255,255,255,0.7)',
                  textDecoration: 'underline',
                  fontFamily: theme.typography.fontFamily, // Usar la fontFamily del tema directamente
                  fontWeight: 600,
                  textTransform: 'none',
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
      )}

      {/* Step 2: Linking in Progress */}
      {step === 2 && (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <CircularProgress size={60} sx={{ mb: 3 }} />
          <Typography 
            variant="h6" 
            gutterBottom
            sx={{
              fontFamily: theme.typography.fontFamily, // Usar la fontFamily del tema directamente
              fontWeight: 600
            }}
          >
            Linking your device...
          </Typography>
          <Typography 
            variant="body2" 
            color="text.secondary"
            sx={{
              fontFamily: theme.typography.fontFamily // Usar la fontFamily del tema directamente
            }}
          >
            Please wait while we connect your Pensation device to your account.
          </Typography>
        </Paper>
      )}

      {/* Step 3: Success or Already Linked */}
      {step === 3 && (
        <Paper sx={{ 
          p: !isMyDevice ? 0 : 4, // Sin padding para PublicProfileCard, con padding para otras vistas
          textAlign: 'center',
          backgroundColor: !isMyDevice ? 'transparent' : 'background.paper', // Fondo transparente para PublicProfileCard
          boxShadow: !isMyDevice ? 'none' : 1, // Sin sombra para PublicProfileCard
          borderRadius: !isMyDevice ? 0 : 1, // Sin border-radius para PublicProfileCard
          border: 'none' // Eliminar cualquier border
        }}>
          {/* <CheckCircle sx={{ fontSize: 60, color: 'success.main', mb: 3 }} /> */}
          
          {pensationInfo?.isLinked ? (
            <Box>
              {isMyDevice ? (
                // Case 2: My Device - Show Private Profile Options
                <Box>
                  <Typography 
                    variant="h6" 
                    gutterBottom 
                    color="success.main"
                    sx={{
                      fontFamily: theme.typography.fontFamily, // Usar la fontFamily del tema directamente
                      fontWeight: 600
                    }}
                  >
                    Welcome Back!
                  </Typography>
                  <Typography 
                    variant="body1" 
                    sx={{ 
                      mb: 3,
                      fontFamily: theme.typography.fontFamily // Usar la fontFamily del tema directamente
                    }}
                  >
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
                    <Typography 
                      variant="subtitle2" 
                      gutterBottom 
                      color="primary"
                      sx={{
                        fontFamily: theme.typography.fontFamily, // Usar la fontFamily del tema directamente
                        fontWeight: 600,
                      }}
                    >
                      📤 Share Your Professional Profile
                    </Typography>
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        mb: 1,
                        fontFamily: theme.typography.fontFamily // Usar la fontFamily del tema directamente
                      }}
                    >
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
              <Typography 
                variant="h6" 
                gutterBottom 
                color="success.main"
                sx={{
                  fontFamily: theme.typography.fontFamily, // Usar la fontFamily del tema directamente
                  fontWeight: 600
                }}
              >
                Device Linked Successfully!
              </Typography>
              <Typography 
                variant="body1" 
                sx={{ 
                  mb: 3,
                  fontFamily: theme.typography.fontFamily // Usar la fontFamily del tema directamente
                }}
              >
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
    </Box>
    </WrapperComponent>
  );
};

export default CleanPensationSetupPage;