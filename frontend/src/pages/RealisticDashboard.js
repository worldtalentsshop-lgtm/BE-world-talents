import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Button,
  LinearProgress,
  Chip,
  Alert,
  Badge,
  IconButton,
  Divider
} from '@mui/material';
import {
  People,
  Event,
  ContactMail,
  TrendingUp,
  Nfc,
  Notifications,
  CheckCircle,
  Schedule,
  Person,
  Business,
  LocationOn
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import dashboardService from '../services/dashboardService';
import profileService from '../services/profileService';
import { useNotifications } from '../contexts/NotificationContext';
import DeviceStatusAlert from '../components/DeviceStatusAlert';
import toast from 'react-hot-toast';

const RealisticDashboard = () => {
  const { t } = useTranslation();
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const { notifications, unreadCount } = useNotifications();
  
  const [dashboardData, setDashboardData] = useState({
    profile: null,
    recentInteractions: [],
    stats: {
      totalConnections: 0,
      totalInteractions: 0,
      profileViews: 0,
      pendingRequests: 0,
      unreadNotifications: 0,
      deviceActive: false
    },
    loading: true
  });

  // Update dashboard when unread count changes
  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user, unreadCount]); // Add unreadCount as dependency

  const fetchDashboardData = async () => {
    try {
      // Fetch dashboard statistics from the new endpoint
      const dashboardRes = await dashboardService.getDashboardStats();
      const dashboardData = dashboardRes.data.data;

      setDashboardData({
        profile: dashboardData.profile,
        recentInteractions: dashboardData.recentInteractions || [],
        stats: {
          ...dashboardData.stats,
          unreadNotifications: unreadCount // Use context value
        },
        loading: false
      });

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error(t('dashboard.loadError'));
      setDashboardData(prev => ({ ...prev, loading: false }));
    }
  };

  const { profile, recentInteractions, stats, loading } = dashboardData;

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <LinearProgress />
        <Typography variant="h4" sx={{ mt: 2 }}>{t('dashboard.loading')}</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          {t('dashboard.welcomeBack', { name: user.firstName })} 👋
        </Typography>
        <Typography variant="body1" color="text.secondary">
          {t('dashboard.subtitle')}
        </Typography>
      </Box>

      {/* 📱 Device Status Alert */}
      <DeviceStatusAlert />

      <Grid container spacing={3}>
        {/* Profile Overview */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar 
                  src={profile?.profilePicture ? profileService.getProfilePictureUrl(profile.profilePicture) : null}
                  sx={{ width: 60, height: 60, mr: 2, bgcolor: 'primary.main' }}
                >
                  {!profile?.profilePicture && `${user.firstName[0]}${user.lastName[0]}`}
                </Avatar>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h6">
                    {user.firstName} {user.lastName}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {profile?.title || t('dashboard.defaultTitle')}
                  </Typography>
                </Box>
              </Box>
              
              {profile?.company && (
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Business sx={{ fontSize: 16, mr: 1, color: 'text.secondary' }} />
                  <Typography variant="body2">{profile.company}</Typography>
                </Box>
              )}
              
              {profile?.location && (
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <LocationOn sx={{ fontSize: 16, mr: 1, color: 'text.secondary' }} />
                  <Typography variant="body2">{profile.location}</Typography>
                </Box>
              )}

              {/* Device Status */}
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                p: 1.5, 
                bgcolor: stats.deviceActive ? 'success.light' : 'error.light',
                borderRadius: 1,
                mb: 2
              }}>
                <Nfc sx={{ mr: 1, color: stats.deviceActive ? 'success.dark' : 'error.dark' }} />
                <Box>
                  <Typography variant="body2" fontWeight="bold">
                    {stats.deviceActive ? 
                      `✅ ${t('dashboard.deviceConnected')}` : 
                      `❌ ${t('dashboard.noDeviceLinked')}`
                    }
                  </Typography>
                  {stats.deviceActive && profile?.pensationId && (
                    <Typography variant="caption" color="text.secondary">
                      ID: {profile.pensationId}
                    </Typography>
                  )}
                </Box>
              </Box>

              <Button 
                variant="outlined" 
                fullWidth 
                onClick={() => navigate('/pensation')}
                startIcon={<Nfc />}
              >
                {stats.deviceActive ? t('dashboard.manageDevice') : t('dashboard.viewDeviceInfo')}
              </Button>
            </CardContent>
          </Card>
        </Grid>

        {/* Stats Overview */}
        <Grid item xs={12} md={8}>
          <Grid container spacing={2}>
            <Grid item xs={6} sm={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <People sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                  <Typography variant="h4">{stats.totalConnections}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {t('dashboard.stats.connections')}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={6} sm={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <ContactMail sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
                  <Typography variant="h4">{stats.totalInteractions}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {t('dashboard.stats.interactions')}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={6} sm={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <TrendingUp sx={{ fontSize: 40, color: 'info.main', mb: 1 }} />
                  <Typography variant="h4">{stats.profileViews}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {t('dashboard.stats.profileViews')}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={6} sm={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Badge badgeContent={unreadCount} color="error">
                    <Notifications sx={{ fontSize: 40, color: 'warning.main', mb: 1 }} />
                  </Badge>
                  <Typography variant="h4">{notifications.length}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {t('dashboard.stats.notifications')}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>

        {/* Recent Notifications */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: 400 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">{t('dashboard.recentNotifications')}</Typography>
                <Button size="small" onClick={() => navigate('/notifications')}>
                  {t('dashboard.viewAll')}
                </Button>
              </Box>
              
              {notifications.length === 0 ? (
                <Alert severity="info">
                  {t('dashboard.noNotifications')}
                </Alert>
              ) : (
                <List>
                  {notifications.slice(0, 4).map((notification, index) => (
                    <React.Fragment key={notification.id}>
                      <ListItem alignItems="flex-start" sx={{ px: 0 }}>
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: getNotificationColor(notification.type) }}>
                            {getNotificationIcon(notification.type)}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              <Typography variant="body2" sx={{ flex: 1 }}>
                                {notification.title}
                              </Typography>
                              {!notification.isRead && (
                                <Chip size="small" label={t('common.new')} color="primary" />
                              )}
                            </Box>
                          }
                          secondary={
                            <Box>
                              <Typography variant="body2" color="text.secondary">
                                {notification.message}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {new Date(notification.createdAt).toLocaleDateString()}
                              </Typography>
                            </Box>
                          }
                        />
                      </ListItem>
                      {index < notifications.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Interactions */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: 400 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>{t('dashboard.recentInteractions')}</Typography>
              
              {recentInteractions.length === 0 ? (
                <Alert severity="info">
                  {t('dashboard.noInteractions')}
                </Alert>
              ) : (
                <List>
                  {recentInteractions.slice(0, 4).map((interaction, index) => (
                    <React.Fragment key={interaction.id}>
                      <ListItem alignItems="flex-start" sx={{ px: 0 }}>
                        <ListItemAvatar>
                          <Avatar 
                            src={interaction.user?.profile?.profilePicture ? 
                              profileService.getProfilePictureUrl(interaction.user.profile.profilePicture) : null}
                            sx={{ bgcolor: 'secondary.main' }}
                          >
                            {!interaction.user?.profile?.profilePicture && 
                              `${interaction.user?.firstName?.[0] || ''}${interaction.user?.lastName?.[0] || ''}`}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <Typography variant="body2">
                              {interaction.user?.firstName} {interaction.user?.lastName}
                            </Typography>
                          }
                          secondary={
                            <Box>
                              <Typography variant="body2" color="text.secondary">
                                {interaction.type === 'contact_exchange' ? `🤝 ${t('dashboard.interactions.contactExchanged')}` : 
                                 interaction.type === 'profile_view' ? `👁️ ${t('dashboard.interactions.viewedProfile')}` : 
                                 `🔗 ${t('dashboard.interactions.connectedViaPensation')}`}
                              </Typography>
                              {interaction.location && (
                                <Typography variant="caption" color="text.secondary">
                                  📍 {interaction.location}
                                </Typography>
                              )}
                              <Typography variant="caption" color="text.secondary" display="block">
                                {new Date(interaction.date).toLocaleDateString()}
                              </Typography>
                            </Box>
                          }
                        />
                      </ListItem>
                      {index < recentInteractions.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>{t('dashboard.quickActions')}</Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={3}>
                  <Button
                    variant="outlined"
                    fullWidth
                    startIcon={<Person />}
                    onClick={() => navigate('/profile')}
                  >
                    {t('dashboard.actions.editProfile')}
                  </Button>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Button
                    variant="outlined"
                    fullWidth
                    startIcon={<Nfc />}
                    onClick={() => navigate('/pensation')}
                  >
                    {t('dashboard.actions.manageDevice')}
                  </Button>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Button
                    variant="outlined"
                    fullWidth
                    startIcon={<Notifications />}
                    onClick={() => navigate('/notifications')}
                  >
                    {t('dashboard.actions.notifications')}
                    {unreadCount > 0 && (
                      <Chip 
                        label={unreadCount} 
                        size="small" 
                        color="error" 
                        sx={{ ml: 1 }} 
                      />
                    )}
                  </Button>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Button
                    variant={stats.pendingRequests > 0 ? "contained" : "outlined"}
                    fullWidth
                    startIcon={<People />}
                    onClick={() => navigate('/notifications')}
                  >
                    {t('dashboard.actions.connectionRequests')}
                    {stats.pendingRequests > 0 && (
                      <Chip 
                        label={stats.pendingRequests} 
                        size="small" 
                        color="primary" 
                        sx={{ ml: 1 }} 
                      />
                    )}
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

// Helper functions
const getNotificationColor = (type) => {
  switch (type) {
    case 'connection_request': return 'primary.main';
    case 'connection_accepted': return 'success.main';
    case 'event_invitation': return 'info.main';
    case 'pensation_interaction': return 'secondary.main';
    default: return 'grey.500';
  }
};

const getNotificationIcon = (type) => {
  switch (type) {
    case 'connection_request': return <Person />;
    case 'connection_accepted': return <CheckCircle />;
    case 'event_invitation': return <Event />;
    case 'pensation_interaction': return <Nfc />;
    default: return <Notifications />;
  }
};

export default RealisticDashboard;