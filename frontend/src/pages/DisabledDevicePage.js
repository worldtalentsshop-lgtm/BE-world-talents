import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Alert,
  Chip,
  Divider
} from '@mui/material';
import {
  Error as ErrorIcon,
  Home as HomeIcon,
  ContactSupport as SupportIcon,
  Nfc as NfcIcon
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';

const StyledCard = styled(Card)(({ theme }) => ({
  maxWidth: 500,
  margin: '0 auto',
  marginTop: theme.spacing(8),
  border: `3px solid ${theme.palette.error.main}`,
  backgroundColor: theme.palette.error.light + '10'
}));

const DisabledDevicePage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const deviceId = searchParams.get('id');
  const [countdown, setCountdown] = useState(10);

  useEffect(() => {
    // Auto redirect después de 10 segundos
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          navigate('/');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [navigate]);

  return (
    <Container maxWidth="sm" sx={{ py: 4 }}>
      <StyledCard>
        <CardContent sx={{ textAlign: 'center', p: 4 }}>
          {/* Error Icon */}
          <Box sx={{ mb: 3 }}>
            <ErrorIcon 
              sx={{ 
                fontSize: 80, 
                color: 'error.main',
                animation: 'pulse 1.5s infinite',
                '@keyframes pulse': {
                  '0%': { transform: 'scale(1)', opacity: 1 },
                  '50%': { transform: 'scale(1.05)', opacity: 0.8 },
                  '100%': { transform: 'scale(1)', opacity: 1 }
                }
              }} 
            />
          </Box>

          {/* Main Title */}
          <Typography variant="h4" color="error" gutterBottom fontWeight="bold">
            🚫 Device Disabled
          </Typography>

          <Typography variant="h6" color="text.secondary" sx={{ mb: 3 }}>
            This NFC device has been disabled
          </Typography>

          {/* Device Info */}
          {deviceId && (
            <Box sx={{ mb: 3 }}>
              <Chip 
                icon={<NfcIcon />}
                label={`Device ID: ${deviceId}`}
                color="error"
                variant="outlined"
                sx={{ fontSize: '1rem', p: 1 }}
              />
            </Box>
          )}

          <Divider sx={{ my: 3 }} />

          {/* Error Message */}
          <Alert severity="error" sx={{ mb: 3, textAlign: 'left' }}>
            <Typography variant="body1" gutterBottom>
              <strong>What does this mean?</strong>
            </Typography>
            <Typography variant="body2" paragraph>
              This device has been disabled by a system administrator and cannot be used for networking at this time.
            </Typography>
            <Typography variant="body2">
              If you own this device, please check your dashboard for more information or contact support.
            </Typography>
          </Alert>

          {/* Action Buttons */}
          <Box sx={{ display: 'flex', gap: 2, flexDirection: 'column', mb: 3 }}>
            <Button 
              variant="contained" 
              color="primary"
              startIcon={<HomeIcon />}
              onClick={() => navigate('/')}
              fullWidth
              size="large"
            >
              Go to Homepage
            </Button>
            
            <Button 
              variant="outlined" 
              color="error"
              startIcon={<SupportIcon />}
              onClick={() => window.open('mailto:support@worldtalents.com')}
              fullWidth
            >
              Contact Support
            </Button>
          </Box>

          {/* Auto Redirect Info */}
          <Box sx={{ p: 2, bgcolor: 'grey.100', borderRadius: 1 }}>
            <Typography variant="body2" color="text.secondary">
              🔄 Auto-redirecting to homepage in <strong>{countdown}</strong> seconds
            </Typography>
          </Box>

          {/* Additional Info */}
          <Box sx={{ mt: 3, textAlign: 'left' }}>
            <Typography variant="h6" gutterBottom>
              📋 Possible reasons for device disability:
            </Typography>
            <Typography variant="body2" component="div">
              • Security policy violation<br/>
              • Maintenance or system updates<br/>
              • Account suspension<br/>
              • Device reported as lost or stolen<br/>
              • Administrative decision
            </Typography>
          </Box>

          {/* Help Text */}
          <Box sx={{ mt: 3, p: 2, bgcolor: 'info.light', borderRadius: 1 }}>
            <Typography variant="body2">
              💡 <strong>Device owner?</strong> Log into your account to see detailed information about your device status and any required actions.
            </Typography>
          </Box>
        </CardContent>
      </StyledCard>
    </Container>
  );
};

export default DisabledDevicePage;
