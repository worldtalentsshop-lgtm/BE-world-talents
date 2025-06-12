import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Alert,
  Button,
  CircularProgress,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Nfc as NfcIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
  Refresh as RefreshIcon,
  Settings as SettingsIcon
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';

const StyledCard = styled(Card)(({ theme, devicestatus }) => ({
  border: devicestatus === 'disabled' ? `3px solid ${theme.palette.error.main}` : 
          devicestatus === 'active' ? `2px solid ${theme.palette.success.main}` : 
          devicestatus === 'available' ? `2px solid ${theme.palette.info.main}` :
          `1px solid ${theme.palette.divider}`,
  backgroundColor: devicestatus === 'disabled' ? theme.palette.error.light + '15' : 
                   devicestatus === 'active' ? theme.palette.success.light + '10' : 
                   devicestatus === 'available' ? theme.palette.info.light + '10' :
                   theme.palette.background.paper,
  transition: 'all 0.3s ease-in-out',
  position: 'relative',
  overflow: 'visible'
}));

const StatusIndicator = styled(Box)(({ theme, devicestatus }) => ({
  position: 'absolute',
  top: -8,
  right: -8,
  width: 24,
  height: 24,
  borderRadius: '50%',
  backgroundColor: devicestatus === 'disabled' ? theme.palette.error.main :
                   devicestatus === 'active' ? theme.palette.success.main :
                   devicestatus === 'available' ? theme.palette.info.main :
                   theme.palette.grey[400],
  border: `3px solid ${theme.palette.background.paper}`,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '12px',
  color: 'white',
  animation: devicestatus === 'disabled' ? 'pulse 1.5s infinite' : 'none',
  '@keyframes pulse': {
    '0%': { transform: 'scale(1)', opacity: 1 },
    '50%': { transform: 'scale(1.1)', opacity: 0.7 },
    '100%': { transform: 'scale(1)', opacity: 1 }
  }
}));

const DeviceStatusCard = ({ variant = 'full' }) => {
  const [deviceStatus, setDeviceStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchDeviceStatus = async () => {
    try {
      setLoading(true);
      const response = await api.get('/dashboard/device-status');

      if (response.data.success) {
        setDeviceStatus(response.data.data.deviceStatus);
      }
    } catch (error) {
      console.error('Error fetching device status:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeviceStatus();
    
    // Refresh cada 30 segundos
    const interval = setInterval(fetchDeviceStatus, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const getStatusData = () => {
    if (!deviceStatus) {
      return {
        icon: <WarningIcon />,
        color: 'default',
        title: 'Loading...',
        subtitle: 'Checking device status',
        status: 'loading',
        severity: 'info',
        message: 'Verificando estado del dispositivo...',
        actionText: 'Wait'
      };
    }

    if (!deviceStatus.hasDevice) {
      return {
        icon: <NfcIcon />,
        color: 'default',
        title: 'No Device Linked',
        subtitle: 'Link your Pensation device to start networking',
        status: 'no_device',
        severity: 'info',
        message: 'Tu dispositivo NFC debe ser vinculado desde el dispositivo físico.',
        actionText: 'Learn More'
      };
    }

    switch (deviceStatus.status) {
      case 'disabled':
        return {
          icon: <ErrorIcon />,
          color: 'error',
          title: '🚫 Device Disabled',
          subtitle: `ID: ${deviceStatus.deviceId} - DISABLED BY ADMIN`,
          status: 'disabled',
          severity: 'error',
          message: 'Tu dispositivo ha sido deshabilitado por un administrador. No podrás usar las funciones de networking hasta que sea habilitado nuevamente.',
          actionText: 'Contact Support'
        };
      
      case 'active':
        return {
          icon: <CheckCircleIcon />,
          color: 'success',
          title: '✅ Device Active',
          subtitle: `ID: ${deviceStatus.deviceId} - Ready for networking`,
          status: 'active',
          severity: 'success',
          message: 'Tu dispositivo está funcionando correctamente y listo para networking.',
          actionText: 'View Analytics'
        };
      
      case 'available':
        return {
          icon: <WarningIcon />,
          color: 'warning',
          title: '⚠️ Device Available',
          subtitle: `ID: ${deviceStatus.deviceId} - Not yet activated`,
          status: 'available',
          severity: 'warning',
          message: 'Tu dispositivo está vinculado pero aún no ha sido usado para networking.',
          actionText: 'Test Device'
        };

      case 'linked_legacy':
        return {
          icon: <CheckCircleIcon />,
          color: 'info',
          title: '🔗 Device Linked (Legacy)',
          subtitle: `ID: ${deviceStatus.deviceId} - Legacy system`,
          status: 'linked_legacy',
          severity: 'info',
          message: 'Tu dispositivo está vinculado al sistema anterior.',
          actionText: 'Upgrade'
        };
      
      default:
        return {
          icon: <WarningIcon />,
          color: 'warning',
          title: 'Unknown Status',
          subtitle: `ID: ${deviceStatus.deviceId || 'Unknown'} - Status unknown`,
          status: 'unknown',
          severity: 'warning',
          message: 'El estado de tu dispositivo no está claro.',
          actionText: 'Refresh'
        };
    }
  };

  const handleAction = () => {
    const statusData = getStatusData();
    
    switch (statusData.status) {
      case 'disabled':
        // Ir a página de soporte o dashboard
        navigate('/dashboard');
        break;
      case 'no_device':
        // Ir a página de setup
        navigate('/pensation/setup');
        break;
      case 'active':
        // Si es View Analytics, ir al dashboard
        if (statusData.actionText === 'View Analytics') {
          navigate('/dashboard');
        } else {
          fetchDeviceStatus();
        }
        break;
      default:
        // Refresh del estado
        fetchDeviceStatus();
        break;
    }
  };

  if (loading) {
    return (
      <StyledCard>
        <CardContent>
          <Box display="flex" alignItems="center" gap={2}>
            <CircularProgress size={40} />
            <Box>
              <Typography variant="h6">Checking Device Status...</Typography>
              <Typography variant="body2" color="text.secondary">
                Please wait while we verify your device
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </StyledCard>
    );
  }

  const statusData = getStatusData();

  // Versión compacta para otras páginas
  if (variant === 'compact') {
    return (
      <StyledCard devicestatus={statusData.status} sx={{ mb: 2 }}>
        <StatusIndicator devicestatus={statusData.status}>
          {statusData.status === 'disabled' ? '!' : 
           statusData.status === 'active' ? '✓' :
           statusData.status === 'available' ? '?' : '·'}
        </StatusIndicator>
        <CardContent sx={{ py: 2 }}>
          <Box display="flex" alignItems="center" justifyContent="space-between">
            <Box display="flex" alignItems="center" gap={2}>
              <Box sx={{ color: statusData.color === 'default' ? 'primary.main' : `${statusData.color}.main` }}>
                {statusData.icon}
              </Box>
              <Box>
                <Typography variant="body1" fontWeight="medium">
                  {statusData.title}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {statusData.subtitle}
                </Typography>
              </Box>
            </Box>
            <Box display="flex" alignItems="center" gap={1}>
              <Chip 
                label={statusData.status.replace('_', ' ')}
                color={statusData.color === 'default' ? 'primary' : statusData.color}
                size="small"
              />
              <Tooltip title="Refresh status">
                <IconButton size="small" onClick={fetchDeviceStatus}>
                  <RefreshIcon />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
        </CardContent>
      </StyledCard>
    );
  }

  // Versión completa para PensationPage
  return (
    <StyledCard devicestatus={statusData.status}>
      <StatusIndicator devicestatus={statusData.status}>
        {statusData.status === 'disabled' ? '!' : 
         statusData.status === 'active' ? '✓' :
         statusData.status === 'available' ? '?' : '·'}
      </StatusIndicator>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Box sx={{ mr: 2, fontSize: 40, color: `${statusData.color}.main` }}>
            {statusData.icon}
          </Box>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6">
              {statusData.title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {statusData.subtitle}
            </Typography>
          </Box>
          <Box display="flex" alignItems="center" gap={1}>
            <Tooltip title="Refresh device status">
              <IconButton onClick={fetchDeviceStatus}>
                <RefreshIcon />
              </IconButton>
            </Tooltip>
            {deviceStatus && deviceStatus.hasDevice && (
              <Tooltip title="Device settings">
                <IconButton>
                  <SettingsIcon />
                </IconButton>
              </Tooltip>
            )}
          </Box>
        </Box>
        
        {deviceStatus && deviceStatus.hasDevice && (
          <Box sx={{ mb: 2 }}>
            <Chip 
              label={`Type: ${deviceStatus.deviceType || 'professional'}`}
              color={statusData.color === 'default' ? 'primary' : statusData.color}
              size="small"
              sx={{ mr: 1 }}
            />
            <Chip 
              label={`Status: ${statusData.status.replace('_', ' ')}`}
              color={statusData.color === 'default' ? 'primary' : statusData.color}
              variant="outlined"
              size="small"
            />
          </Box>
        )}
        
        <Alert severity={statusData.severity} sx={{ mb: 2 }}>
          {statusData.message}
        </Alert>

        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
          <Button 
            variant={statusData.status === 'disabled' ? 'contained' : 'outlined'}
            color={statusData.color === 'default' ? 'primary' : statusData.color}
            onClick={handleAction}
            size="small"
          >
            {statusData.actionText}
          </Button>
          {statusData.status === 'disabled' && (
            <Button 
              variant="outlined"
              color="primary"
              onClick={() => navigate('/dashboard')}
              size="small"
            >
              View Details
            </Button>
          )}
        </Box>
      </CardContent>
    </StyledCard>
  );
};

export default DeviceStatusCard;
