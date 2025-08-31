import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { API_BASE_URL } from '../config/api';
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
  Card,
  CardContent,
  Stepper,
  Step,
  StepLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  Nfc,
  CheckCircle,
  PersonAdd,
  Link as LinkIcon,
  Warning,
  BugReport
} from '@mui/icons-material';
import pensationService from '../services/pensationService';
import { checkAuth, logout } from '../store/slices/authSlice';
import toast from 'react-hot-toast';

const PensationSetupPage = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const pensationId = searchParams.get('id');
  const source = searchParams.get('source');
  const error = searchParams.get('error');

  // FORCE CLEAR CORRUPTED STATE IMMEDIATELY
  useEffect(() => {
    const token = localStorage.getItem('token');
    console.log('🔍 Auth State Check:', {
      isAuthenticated,
      user,
      token,
      userType: typeof user,
      userKeys: user ? Object.keys(user) : null
    });

    // If we have inconsistent state, FORCE clear everything
    if (isAuthenticated || token || user) {
      console.log('🧹 FORCE CLEARING ALL AUTH DATA');
      localStorage.clear();
      sessionStorage.clear();
      
      // Force Redux to reset
      dispatch({ type: 'auth/logout/fulfilled' });
      
      // Force page reload to ensure clean state
      window.location.reload();
      return;
    }
  }, []);

  const [step, setStep] = useState(0);
  const [pensationType, setPensationType] = useState('professional');
  const [loading, setLoading] = useState(true);
  const [pensationInfo, setPensationInfo] = useState(null);
  const [showLoginDialog, setShowLoginDialog] = useState(false);

  const steps = [t('pensation.verify_device'), t('pensation.choose_action'), t('pensation.complete_setup')];

  useEffect(() => {
    if (!pensationId) {
      toast.error(t('pensation.invalid_pensation_id'));
      navigate('/');
      return;
    }

    checkPensationStatus();
  }, [pensationId]);

  const checkPensationStatus = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/nfc/api/${pensationId}`);
      const data = await response.json();
      
      setPensationInfo(data.data);
      
      if (data.data.isLinked) {
        // Device is already linked to someone
        setStep(3);
        toast.info(t('pensation.device_belongs_to', { name: data.data.user.name }));
      } else {
        // Device is available for linking
        setStep(1);
      }
    } catch (error) {
      console.error('Error checking pensation status:', error);
      toast.error(t('pensation.error_verifying_device'));
      setStep(1); // Allow manual setup even if verification fails
    } finally {
      setLoading(false);
    }
  };

  const handleLinkDevice = async () => {
    if (!isAuthenticated) {
      setShowLoginDialog(true);
      return;
    }

    try {
      setStep(2);
      setLoading(true);

      const linkResponse = await pensationService.linkPensation(pensationId, pensationType);
      
      setStep(3);
      toast.success(t('pensation.device_linked_successfully'));
      
      // 🎯 MEJORA: Redirigir al perfil público NFC después de vincular el dispositivo
      setTimeout(() => {
        navigate(`/nfc/${pensationId}`);
      }, 3000);

    } catch (error) {
      toast.error(error.response?.data?.error || t('pensation.failed_to_link_device'));
      
      // 🎯 MEJORA: Redirigir SIEMPRE al perfil público NFC, incluso en caso de error
      // El usuario puede ver el dispositivo y reintentar si es necesario
      setTimeout(() => {
        navigate(`/nfc/${pensationId}`);
      }, 2000);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAccount = () => {
    // Store pensation ID in localStorage to link after registration
    localStorage.setItem('pendingPensationId', pensationId);
    localStorage.setItem('pendingPensationType', pensationType);
    navigate('/register?from=pensation');
  };

  const handleLogin = () => {
    // Store pensation ID in localStorage to link after login
    localStorage.setItem('pendingPensationId', pensationId);
    localStorage.setItem('pendingPensationType', pensationType);
    navigate('/login?from=pensation');
  };

  if (loading && step === 0) {
    return (
      <Container maxWidth="sm" sx={{ py: 8 }}>
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <CircularProgress size={60} sx={{ mb: 3 }} />
          <Typography variant="h6" gutterBottom>
            {t('pensation.verifying_device')}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('pensation.device_id')}: {pensationId}
          </Typography>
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
          {t('pensation.device_setup')}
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
            t('pensation.scan_failed_manual') :
            t('pensation.setup_error')
          }
        </Alert>
      )}

      {/* Step 1: Choose Action */}
      {step === 1 && (
        <Paper sx={{ p: 4 }}>
          <Typography variant="h6" gutterBottom>
            {t('pensation.device_id')}: {pensationId}
          </Typography>
          
          <FormControl fullWidth sx={{ mb: 3 }}>
            <InputLabel>{t('pensation.device_type')}</InputLabel>
            <Select
              value={pensationType}
              onChange={(e) => setPensationType(e.target.value)}
              label={t('pensation.device_type')}
            >
              <MenuItem value="professional">{t('pensation.professional')}</MenuItem>
              <MenuItem value="kids">{t('pensation.kids')}</MenuItem>
              <MenuItem value="kids-plus">{t('pensation.kids_plus')}</MenuItem>
            </Select>
          </FormControl>

          {/* ALWAYS show create/login options until we have VALID auth */}
          <Box>
            <Typography variant="body1" sx={{ mb: 3 }}>
              {t('pensation.need_account')}
            </Typography>
            
            <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
              <Button
                variant="contained"
                fullWidth
                size="large"
                onClick={handleCreateAccount}
                startIcon={<PersonAdd />}
              >
                {t('auth.create_new_account')}
              </Button>
              <Button
                variant="outlined"
                fullWidth
                size="large"
                onClick={handleLogin}
                startIcon={<LinkIcon />}
              >
                {t('auth.login_to_existing_account')}
              </Button>
            </Box>
            
            {/* Debug info */}
            <Alert severity="info" sx={{ mt: 2 }}>
              <Typography variant="body2">
                Debug: isAuth={String(isAuthenticated)}, user={user ? 'exists' : 'null'}
              </Typography>
            </Alert>
          </Box>
        </Paper>
      )}

      {/* Step 2: Linking in Progress */}
      {step === 2 && (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <CircularProgress size={60} sx={{ mb: 3 }} />
          <Typography variant="h6" gutterBottom>
            {t('pensation.linking_device')}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('pensation.linking_wait_message')}
          </Typography>
        </Paper>
      )}

      {/* Step 3: Success or Already Linked */}
      {step === 3 && (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <CheckCircle sx={{ fontSize: 60, color: 'success.main', mb: 3 }} />
          
          {pensationInfo?.isLinked ? (
            <Box>
              <Typography variant="h6" gutterBottom>
                {t('pensation.device_already_linked')}
              </Typography>
              <Typography variant="body1" sx={{ mb: 3 }}>
                {t('pensation.device_belongs_to_user', { name: pensationInfo.user.name })}
              </Typography>
              <Button
                variant="outlined"
                onClick={() => navigate(`/nfc/${pensationId}`)}
              >
                {t('profile.view_profile')}
              </Button>
            </Box>
          ) : (
            <Box>
              <Typography variant="h6" gutterBottom color="success.main">
                {t('pensation.device_linked_success_title')}
              </Typography>
              <Typography variant="body1" sx={{ mb: 3 }}>
                {t('pensation.device_ready_networking')}
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
                <Button
                  variant="contained"
                  onClick={() => navigate(`/nfc/${pensationId}`)}
                >
                  {t('profile.view_profile')}
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => navigate('/pensation')}
                >
                  {t('pensation.manage_device')}
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => navigate('/dashboard')}
                >
                  {t('navigation.dashboard')}
                </Button>
              </Box>
            </Box>
          )}
        </Paper>
      )}

      {/* Login Required Dialog */}
      <Dialog open={showLoginDialog} onClose={() => setShowLoginDialog(false)}>
        <DialogTitle>{t('auth.login_required')}</DialogTitle>
        <DialogContent>
          <Typography variant="body1">
            {t('pensation.login_required_message')}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowLoginDialog(false)}>{t('common.cancel')}</Button>
          <Button variant="contained" onClick={handleLogin}>
            {t('auth.login')}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default PensationSetupPage;