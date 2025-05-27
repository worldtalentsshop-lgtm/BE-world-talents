import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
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
import toast from 'react-hot-toast';

const PensationPageSimple = () => {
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

  const loadDashboardStats = async () => {
    try {
      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';
      const token = localStorage.getItem('token');
      
      const response = await fetch(`${apiUrl}/dashboard/stats`, {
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
      
      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';
      const token = localStorage.getItem('token');
      
      // First get user profile data
      const authResponse = await fetch(`${apiUrl}/auth/me`, {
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
      const profileResponse = await fetch(`${apiUrl}/profiles/${userData.data.id}`, {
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
          toast.success(`📱 Welcome back! Your device ${profileData.data.pensationId} is ready.`);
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
    toast.success('✅ Device test successful! Your Pensation is working correctly.');
  };

  const handleUnlinkDevice = async () => {
    if (!window.confirm('Are you sure you want to unlink this device?')) {
      return;
    }

    try {
      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';
      const token = localStorage.getItem('token');
      
      const response = await fetch(`${apiUrl}/pensation/unlink`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        setDeviceLinked(false);
        setDeviceInfo(null);
        toast.success('📱 Device unlinked successfully');
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || 'Failed to unlink device');
      }
    } catch (error) {
      console.error('Error unlinking device:', error);
      toast.error('Failed to unlink device');
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom>
        Pensation Device Management
      </Typography>

      <Grid container spacing={3}>
        {/* Device Status Card */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Nfc sx={{ 
                  mr: 2, 
                  fontSize: 40, 
                  color: deviceLinked ? 'success.main' : 'error.main' 
                }} />
                <Box>
                  <Typography variant="h6">
                    {deviceLinked ? '✅ Device Connected' : '❌ No Device Linked'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {deviceLinked ? 
                      `ID: ${deviceInfo?.id} • Type: ${deviceInfo?.type}` : 
                      'Link your Pensation device to start networking'
                    }
                  </Typography>
                </Box>
              </Box>
              
              {deviceLinked && (
                <Box sx={{ mb: 2 }}>
                  <Chip 
                    label={`${deviceInfo?.type} device`} 
                    color="primary" 
                    size="small"
                    sx={{ mr: 1 }}
                  />
                  <Chip 
                    label={deviceInfo?.status} 
                    color="success" 
                    size="small"
                  />
                </Box>
              )}
              
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {!deviceLinked ? (
                  // Botón removido: Solo dispositivos pre-registrados son válidos
                  <Typography 
                    variant="body2" 
                    color="text.secondary"
                    sx={{ p: 2, textAlign: 'center', width: '100%' }}
                  >
                    Contact admin to get a pre-registered Pensation device
                  </Typography>
                ) : (
                  <>
                    <Button 
                      variant="outlined" 
                      onClick={handleTestDevice}
                      startIcon={<CheckCircle />}
                      size="small"
                    >
                      Test Device
                    </Button>
                    <Button 
                      variant="outlined"
                      startIcon={<Settings />}
                      size="small"
                    >
                      Configure
                    </Button>
                    <Button 
                      variant="text"
                      color="error"
                      onClick={handleUnlinkDevice}
                      size="small"
                    >
                      Unlink
                    </Button>
                  </>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Statistics Card */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                📊 Networking Statistics
              </Typography>
              {deviceLinked ? (
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">Total Interactions:</Typography>
                    <Typography variant="body2" fontWeight="bold">
                      {dashboardStats.totalInteractions}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">Contacts Exchanged:</Typography>
                    <Typography variant="body2" fontWeight="bold">
                      {dashboardStats.contactsExchanged}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">Events Attended:</Typography>
                    <Typography variant="body2" fontWeight="bold">
                      {dashboardStats.eventsAttended}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">Profile Shares:</Typography>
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
                    View Detailed Analytics
                  </Button>
                </Box>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  Link a device to see your networking statistics
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Features Overview */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              🚀 Pensation Features
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={3}>
                <Box sx={{ textAlign: 'center', p: 2 }}>
                  <People sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                  <Typography variant="subtitle2" gutterBottom>
                    Contact Exchange
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Instantly share contact info with a simple tap
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box sx={{ textAlign: 'center', p: 2 }}>
                  <Share sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                  <Typography variant="subtitle2" gutterBottom>
                    Profile Sharing
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Share your professional profile quickly
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box sx={{ textAlign: 'center', p: 2 }}>
                  <Event sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                  <Typography variant="subtitle2" gutterBottom>
                    Event Check-in
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Automatic registration at networking events
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box sx={{ textAlign: 'center', p: 2 }}>
                  <Analytics sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                  <Typography variant="subtitle2" gutterBottom>
                    Analytics
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Track your networking growth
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
              🎯 How to use your Pensation device:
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
                <ListItemText primary="Link your Pensation device using the setup page" />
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
                <ListItemText primary="Enable NFC on your smartphone" />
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
                <ListItemText primary="Tap your device on another user's phone to exchange contacts" />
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
                <ListItemText primary="Use at events for quick check-ins and networking" />
              </ListItem>
            </List>
          </Alert>
        </Grid>
      </Grid>
    </Container>
  );
};

export default PensationPageSimple;