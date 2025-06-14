import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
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

  const steps = ['Verify Device', 'Choose Action', 'Complete Setup'];

  useEffect(() => {
    if (!pensationId) {
      toast.error('Invalid Pensation ID');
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
        toast.info(`This device belongs to ${data.data.user.name}`);
      } else {
        // Device is available for linking
        setStep(1);
      }
    } catch (error) {
      console.error('Error checking pensation status:', error);
      toast.error('Error verifying device');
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

      await pensationService.linkPensation(pensationId, pensationType);
      
      setStep(3);
      toast.success('Pensation device linked successfully!');
      
      // Redirect to profile after 3 seconds
      setTimeout(() => {
        navigate('/pensation');
      }, 3000);

    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to link device');
      setStep(1);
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
            Verifying your Pensation device...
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
        <Nfc sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
        <Typography variant="h4" gutterBottom>
          Pensation Device Setup
        </Typography>
        <Typography variant="body1" color="text.secondary">
          {source === 'nfc' ? 'Device detected via NFC scan' : 'Manual device setup'}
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

          {/* ALWAYS show create/login options until we have VALID auth */}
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
              <Typography variant="h6" gutterBottom>
                Device Already Linked
              </Typography>
              <Typography variant="body1" sx={{ mb: 3 }}>
                This Pensation device belongs to <strong>{pensationInfo.user.name}</strong>
              </Typography>
              <Button
                variant="outlined"
                onClick={() => navigate(`/profile/${pensationInfo.user.id}`)}
              >
                View Profile
              </Button>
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

      {/* Login Required Dialog */}
      <Dialog open={showLoginDialog} onClose={() => setShowLoginDialog(false)}>
        <DialogTitle>Login Required</DialogTitle>
        <DialogContent>
          <Typography variant="body1">
            You need to be logged in to link a Pensation device to your account.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowLoginDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleLogin}>
            Login
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default PensationSetupPage;