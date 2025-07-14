import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  IconButton,
  Typography,
  Collapse
} from '@mui/material';
import {
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Nfc as NfcIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import api from '../services/api';
import toast from 'react-hot-toast';

const StyledCard = styled(Card)(({ theme, status }) => ({
  border: status === 'disabled' ? `2px solid ${theme.palette.error.main}` : 
          status === 'active' ? `2px solid ${theme.palette.success.main}` : 
          `1px solid ${theme.palette.divider}`,
  backgroundColor: status === 'disabled' ? theme.palette.error.light + '10' : 
                   status === 'active' ? theme.palette.success.light + '10' : 
                   theme.palette.background.paper
}));

const DeviceStatusAlert = () => {
  const { t } = useTranslation();
  const [deviceStatus, setDeviceStatus] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);

  const fetchDeviceStatus = async () => {
    try {
      setLoading(true);
      const response = await api.get('/dashboard/device-status');

      if (response.data.success) {
        setDeviceStatus(response.data.data.deviceStatus);
        setNotifications(response.data.data.notifications);
        
        // Auto-expandir si hay alertas críticas
        if (response.data.data.hasAlert) {
          setExpanded(true);
        }
      }
    } catch (error) {
      console.error('Error fetching device status:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeviceStatus();
    
    // Polling cada 30 segundos para actualizar estado
    const interval = setInterval(fetchDeviceStatus, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const handleRefresh = () => {
    toast.promise(
      fetchDeviceStatus(),
      {
        loading: t('device.updating_status'),
        success: t('device.status_updated'),
        error: t('device.update_error')
      }
    );
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'disabled':
        return <ErrorIcon color="error" />;
      case 'active':
        return <CheckCircleIcon color="success" />;
      case 'available':
        return <NfcIcon color="info" />;
      default:
        return <WarningIcon color="warning" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'disabled':
        return 'error';
      case 'active':
        return 'success';
      case 'available':
        return 'info';
      default:
        return 'warning';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'disabled':
        return t('device.status.disabled');
      case 'active':
        return t('device.status.active');
      case 'available':
        return t('device.status.available');
      case 'linked_legacy':
        return t('device.status.linked');
      default:
        return t('device.status.unknown');
    }
  };

  if (loading) {
    return (
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Box display="flex" alignItems="center" gap={2}>
            <NfcIcon />
            <Typography>{t('device.checking_status')}</Typography>
            <RefreshIcon className="spinning" />
          </Box>
        </CardContent>
      </Card>
    );
  }

  if (!deviceStatus || !deviceStatus.hasDevice) {
    return (
      <Alert severity="info" sx={{ mb: 2 }}>
        <AlertTitle>Dispositivo NFC no configurado</AlertTitle>
        No tienes un dispositivo Pensation vinculado a tu cuenta.{' '}
        <Button size="small" variant="outlined" sx={{ ml: 1 }}>
          Vincular dispositivo
        </Button>
      </Alert>
    );
  }

  // CASO CRÍTICO: Dispositivo deshabilitado
  if (deviceStatus.isDisabled) {
    return (
      <StyledCard status="disabled" sx={{ mb: 2 }}>
        <CardContent>
          <Alert severity="error" sx={{ mb: 2 }}>
            <AlertTitle>
              <Box display="flex" alignItems="center" gap={1}>
                <ErrorIcon />
                Tu dispositivo NFC está deshabilitado
              </Box>
            </AlertTitle>
            <Typography variant="body2" sx={{ mb: 2 }}>
              El dispositivo <strong>{deviceStatus.deviceId}</strong> ha sido deshabilitado por un administrador.
              No podrás usar las funciones de networking hasta que sea habilitado nuevamente.
            </Typography>
            
            <Button 
              variant="outlined" 
              color="error" 
              onClick={() => setExpanded(!expanded)}
              endIcon={expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
            >
              {expanded ? t('common.hide') : t('common.show')} {t('device.details')}
            </Button>
          </Alert>

          <Collapse in={expanded}>
            <Box sx={{ mt: 2 }}>
              <Typography variant="h6" gutterBottom>
                📱 Información del dispositivo
              </Typography>
              <Box display="flex" gap={2} flexWrap="wrap" sx={{ mb: 2 }}>
                <Chip 
                  icon={getStatusIcon(deviceStatus.status)}
                  label={`Estado: ${getStatusText(deviceStatus.status)}`}
                  color={getStatusColor(deviceStatus.status)}
                />
                <Chip 
                  label={`ID: ${deviceStatus.deviceId}`}
                  variant="outlined"
                />
                <Chip 
                  label={`Tipo: ${deviceStatus.deviceType}`}
                  variant="outlined"
                />
              </Box>

              {notifications.length > 0 && (
                <>
                  <Typography variant="h6" gutterBottom>
                    🔔 Notificaciones recientes
                  </Typography>
                  {notifications.map((notification, index) => (
                    <Alert 
                      key={index} 
                      severity={notification.type === 'device_disabled' ? 'error' : 'info'}
                      sx={{ mb: 1 }}
                    >
                      <AlertTitle>{notification.title}</AlertTitle>
                      {notification.message}
                    </Alert>
                  ))}
                </>
              )}

              <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                💡 <strong>¿Qué puedes hacer?</strong><br/>
                • Contacta al administrador del sistema<br/>
                • Verifica que no hayas violado las políticas de uso<br/>
                • Espera a que el dispositivo sea habilitado nuevamente
              </Typography>
            </Box>
          </Collapse>
        </CardContent>
      </StyledCard>
    );
  }

  // CASO NORMAL: Dispositivo activo con notificaciones pendientes
  if (notifications.length > 0) {
    return (
      <StyledCard status={deviceStatus.status} sx={{ mb: 2 }}>
        <CardContent>
          <Box display="flex" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
            <Box display="flex" alignItems="center" gap={2}>
              {getStatusIcon(deviceStatus.status)}
              <Box>
                <Typography variant="h6">
                  Dispositivo NFC {getStatusText(deviceStatus.status)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {deviceStatus.deviceId}
                </Typography>
              </Box>
            </Box>
            <Box display="flex" alignItems="center" gap={1}>
              <Chip 
                label={`${notifications.length} notificación${notifications.length > 1 ? 'es' : ''}`}
                color="warning"
                size="small"
              />
              <IconButton onClick={handleRefresh} size="small">
                <RefreshIcon />
              </IconButton>
            </Box>
          </Box>

          <Button 
            variant="outlined"
            onClick={() => setExpanded(!expanded)}
            endIcon={expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
            size="small"
          >
            {expanded ? t('common.hide') : t('common.show')} {t('notifications.title')}
          </Button>

          <Collapse in={expanded}>
            <Box sx={{ mt: 2 }}>
              {notifications.map((notification, index) => (
                <Alert 
                  key={index}
                  severity={notification.type === 'device_enabled' ? 'success' : 'info'}
                  sx={{ mb: 1 }}
                >
                  <AlertTitle>{notification.title}</AlertTitle>
                  {notification.message}
                </Alert>
              ))}
            </Box>
          </Collapse>
        </CardContent>
      </StyledCard>
    );
  }

  // CASO NORMAL: Todo OK, mostrar estado compacto
  return (
    <Card sx={{ mb: 2, border: '1px solid', borderColor: 'success.light' }}>
      <CardContent sx={{ py: 1.5 }}>
        <Box display="flex" alignItems="center" justifyContent="space-between" gap={2}>
          <Box display="flex" alignItems="center" gap={2}>
            {getStatusIcon(deviceStatus.status)}
            <Box>
              <Typography variant="body2" fontWeight="medium">
                Dispositivo NFC {getStatusText(deviceStatus.status)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {deviceStatus.deviceId}
              </Typography>
            </Box>
          </Box>
          <Box display="flex" alignItems="center" gap={1}>
            <Chip 
              label={getStatusText(deviceStatus.status)}
              color={getStatusColor(deviceStatus.status)}
              size="small"
            />
            <IconButton onClick={handleRefresh} size="small">
              <RefreshIcon />
            </IconButton>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default DeviceStatusAlert;
