import React, { useState, useEffect } from 'react';
import {
  IconButton,
  Badge,
  Tooltip,
  Menu,
  MenuItem,
  Typography,
  Box,
  Chip,
  Alert
} from '@mui/material';
import {
  Nfc as NfcIcon,
  Error as ErrorIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import api from '../services/api';

const StyledBadge = styled(Badge)(({ theme, devicestatus }) => ({
  '& .MuiBadge-badge': {
    backgroundColor: devicestatus === 'disabled' ? theme.palette.error.main :
                    devicestatus === 'active' ? theme.palette.success.main :
                    theme.palette.warning.main,
    color: devicestatus === 'disabled' ? theme.palette.error.contrastText :
           devicestatus === 'active' ? theme.palette.success.contrastText :
           theme.palette.warning.contrastText,
  },
}));

const DeviceStatusIndicator = () => {
  const [deviceStatus, setDeviceStatus] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDeviceStatus = async () => {
    try {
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
    
    // Verificar cada 60 segundos
    const interval = setInterval(fetchDeviceStatus, 60000);
    
    return () => clearInterval(interval);
  }, []);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const getTooltipText = () => {
    if (!deviceStatus || !deviceStatus.hasDevice) {
      return 'Sin dispositivo NFC';
    }
    
    switch (deviceStatus.status) {
      case 'disabled':
        return 'Dispositivo deshabilitado';
      case 'active':
        return 'Dispositivo activo';
      case 'available':
        return 'Dispositivo disponible';
      default:
        return 'Estado desconocido';
    }
  };

  const getIcon = () => {
    if (!deviceStatus || !deviceStatus.hasDevice) {
      return <NfcIcon />;
    }
    
    switch (deviceStatus.status) {
      case 'disabled':
        return <ErrorIcon />;
      case 'active':
        return <CheckCircleIcon />;
      default:
        return <NfcIcon />;
    }
  };

  const getStatusColor = () => {
    if (!deviceStatus || !deviceStatus.hasDevice) {
      return 'default';
    }
    
    switch (deviceStatus.status) {
      case 'disabled':
        return 'error';
      case 'active':
        return 'success';
      case 'available':
        return 'warning';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <Tooltip title="Verificando dispositivo...">
        <IconButton color="inherit">
          <NfcIcon />
        </IconButton>
      </Tooltip>
    );
  }

  return (
    <>
      <Tooltip title={getTooltipText()}>
        <IconButton color="inherit" onClick={handleClick}>
          <StyledBadge 
            variant={deviceStatus?.isDisabled ? "dot" : "standard"}
            devicestatus={deviceStatus?.status}
          >
            {getIcon()}
          </StyledBadge>
        </IconButton>
      </Tooltip>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        PaperProps={{
          sx: { width: 320, maxWidth: '90vw' }
        }}
      >
        <MenuItem disabled>
          <Box sx={{ width: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Estado del Dispositivo NFC
            </Typography>
            
            {!deviceStatus || !deviceStatus.hasDevice ? (
              <Alert severity="info" size="small">
                No tienes un dispositivo NFC vinculado
              </Alert>
            ) : (
              <Box>
                <Box display="flex" alignItems="center" gap={1} sx={{ mb: 1 }}>
                  <Chip
                    icon={getIcon()}
                    label={getTooltipText()}
                    color={getStatusColor()}
                    size="small"
                  />
                </Box>
                
                <Typography variant="body2" color="text.secondary">
                  ID: {deviceStatus.deviceId}
                </Typography>
                
                {deviceStatus.isDisabled && (
                  <Alert severity="error" sx={{ mt: 1 }}>
                    <Typography variant="body2">
                      Tu dispositivo ha sido deshabilitado. Ve al dashboard para más información.
                    </Typography>
                  </Alert>
                )}
              </Box>
            )}
          </Box>
        </MenuItem>
      </Menu>
    </>
  );
};

export default DeviceStatusIndicator;
