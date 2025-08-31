import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { API_BASE_URL, API_URL } from '../config/api';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Alert,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider
} from '@mui/material';
import {
  Nfc,
  CheckCircle,
  Settings,
  Analytics,
  Share,
  People,
  Event,
  History
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import DeviceStatusCard from '../components/DeviceStatusCard';
import toast from 'react-hot-toast';

const PensationPageSimple = () => {
  const { t } = useTranslation();
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [deviceLinked, setDeviceLinked] = useState(false);
  const [deviceInfo, setDeviceInfo] = useState(null);
  const [dashboardStats, setDashboardStats] = useState({
    totalInteractions: 0,
    contactsExchanged: 0,
    eventsAttended: 0,
    profileShares: 0
  });

  useEffect(() => {
    if (user && user.id) {
      checkUserPensationDevice();
      loadDashboardStats();
    }
  }, [user]);

  // 🎯 AUTO-REDIRECT: Si tiene dispositivo NFC vinculado, redirigir al perfil público
  useEffect(() => {
    // if (deviceInfo?.id && deviceLinked) {
    //   // Pequeño delay para mostrar que se está redirigiendo
    //   toast.success('Redirecting to your NFC public profile...');
    //   setTimeout(() => {
    //     navigate(`/nfc/${deviceInfo.id}`);
    //   }, 1000);
    // }
  }, [deviceInfo, deviceLinked, navigate]);

  const loadDashboardStats = async () => {
    try {
      const token = localStorage.getItem('token');
      
      const response = await fetch(`${API_URL}/dashboard/stats`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.data?.stats) {
          setDashboardStats({
            totalInteractions: data.data.stats.totalInteractions || 0,
            contactsExchanged: data.data.stats.contactsExchanged || 0,
            eventsAttended: data.data.stats.eventsAttended || 0,
            profileShares: data.data.stats.profileShares || 0
          });
        }
      }
    } catch (error) {
      console.error('Error loading dashboard stats:', error);
    }
  };

  const checkUserPensationDevice = async () => {
    try {
      console.log('📱 PensationPage: Checking for linked devices for user:', user.id);
      
      const token = localStorage.getItem('token');
      
      // First get user profile data
      const authResponse = await fetch(`${API_URL}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!authResponse.ok) {
        throw new Error('Failed to fetch user data');
      }

      const userData = await authResponse.json();
      console.log('👤 User data from /auth/me:', userData);

      // Then get profile data
      const profileResponse = await fetch(`${API_URL}/profiles/${userData.data.id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (profileResponse.ok) {
        const profileData = await profileResponse.json();
        console.log('📋 Profile data:', profileData);
        
        if (profileData.data && profileData.data.pensationId) {
          console.log('✅ Found linked device:', profileData.data.pensationId);
          setDeviceLinked(true);
          setDeviceInfo({
            id: profileData.data.pensationId,
            type: profileData.data.pensationType || 'professional',
            linkedDate: new Date(profileData.data.updatedAt || profileData.data.createdAt).toLocaleDateString(),
            status: 'active'
          });
          toast.success(t('pensation.deviceWelcome', { deviceId: profileData.data.pensationId }));
        } else {
          console.log('❌ No linked device found in profile');
          setDeviceLinked(false);
          setDeviceInfo(null);
        }
      } else {
        console.error('Failed to fetch profile data');
        setDeviceLinked(false);
        setDeviceInfo(null);
      }
    } catch (error) {
      console.error('Error checking pensation device:', error);
      setDeviceLinked(false);
      setDeviceInfo(null);
    }
  };

  const handleLinkDevice = () => {
    navigate('/pensation/setup?source=manual');
  };

  const handleTestDevice = () => {
    toast.success(t('pensation.testSuccess'));
  };

  const handleUnlinkDevice = async () => {
    if (!window.confirm(t('pensation.unlinkConfirm'))) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      
      const response = await fetch(`${API_URL}/pensation/unlink`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        setDeviceLinked(false);
        setDeviceInfo(null);
        toast.success(t('pensation.unlinkSuccess'));
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || t('pensation.unlinkError'));
      }
    } catch (error) {
      console.error('Error unlinking device:', error);
      toast.error(t('pensation.unlinkError'));
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom>
        {t('pensation.deviceManagement')}
      </Typography>

      <Grid container spacing={3}>
        {/* 📱 Enhanced Device Status Card */}
        <Grid item xs={12} md={6}>
          <DeviceStatusCard variant="full" />
        </Grid>

        {/* Statistics Card */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                📊 {t('pensation.networkingStats')}
              </Typography>
              {deviceLinked ? (
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">{t('pensation.stats.totalInteractions')}:</Typography>
                    <Typography variant="body2" fontWeight="bold">
                      {dashboardStats.totalInteractions}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">{t('pensation.stats.contactsExchanged')}:</Typography>
                    <Typography variant="body2" fontWeight="bold">
                      {dashboardStats.contactsExchanged}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">{t('pensation.stats.eventsAttended')}:</Typography>
                    <Typography variant="body2" fontWeight="bold">
                      {dashboardStats.eventsAttended}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">{t('pensation.stats.profileShares')}:</Typography>
                    <Typography variant="body2" fontWeight="bold">
                      {dashboardStats.profileShares}
                    </Typography>
                  </Box>
                  
                  <Button 
                    variant="text" 
                    startIcon={<Analytics />}
                    size="small" 
                    onClick={() => navigate('/dashboard')}
                    sx={{ mt: 2 }}
                    fullWidth
                  >
                    {t('pensation.viewDetailedAnalytics')}
                  </Button>
                </Box>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  {t('pensation.linkDeviceToSeeStats')}
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Features Overview */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              🚀 {t('pensation.features.title')}
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={3}>
                <Box sx={{ textAlign: 'center', p: 2 }}>
                  <People sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                  <Typography variant="subtitle2" gutterBottom>
                    {t('pensation.features.contactExchange.title')}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {t('pensation.features.contactExchange.description')}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box sx={{ textAlign: 'center', p: 2 }}>
                  <Share sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                  <Typography variant="subtitle2" gutterBottom>
                    {t('pensation.features.profileSharing.title')}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {t('pensation.features.profileSharing.description')}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box sx={{ textAlign: 'center', p: 2 }}>
                  <Event sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                  <Typography variant="subtitle2" gutterBottom>
                    {t('pensation.features.eventCheckin.title')}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {t('pensation.features.eventCheckin.description')}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box sx={{ textAlign: 'center', p: 2 }}>
                  <Analytics sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                  <Typography variant="subtitle2" gutterBottom>
                    {t('pensation.features.analytics.title')}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {t('pensation.features.analytics.description')}
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        {/* Setup Instructions */}
        <Grid item xs={12}>
          <Alert severity="info" sx={{ mb: 2 }}>
            <Typography variant="h6" gutterBottom>
              🎯 {t('pensation.instructions.title')}
            </Typography>
            <List dense>
              <ListItem>
                <ListItemIcon>
                  <Box sx={{ 
                    width: 24, 
                    height: 24, 
                    borderRadius: '50%', 
                    bgcolor: 'primary.main', 
                    color: 'white', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}>
                    1
                  </Box>
                </ListItemIcon>
                <ListItemText primary={t('pensation.instructions.step1')} />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <Box sx={{ 
                    width: 24, 
                    height: 24, 
                    borderRadius: '50%', 
                    bgcolor: 'primary.main', 
                    color: 'white', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}>
                    2
                  </Box>
                </ListItemIcon>
                <ListItemText primary={t('pensation.instructions.step2')} />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <Box sx={{ 
                    width: 24, 
                    height: 24, 
                    borderRadius: '50%', 
                    bgcolor: 'primary.main', 
                    color: 'white', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}>
                    3
                  </Box>
                </ListItemIcon>
                <ListItemText primary={t('pensation.instructions.step3')} />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <Box sx={{ 
                    width: 24, 
                    height: 24, 
                    borderRadius: '50%', 
                    bgcolor: 'primary.main', 
                    color: 'white', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}>
                    4
                  </Box>
                </ListItemIcon>
                <ListItemText primary={t('pensation.instructions.step4')} />
              </ListItem>
            </List>
          </Alert>
        </Grid>
      </Grid>
    </Container>
  );
};

export default PensationPageSimple;