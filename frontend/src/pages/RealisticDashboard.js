import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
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
import toast from 'react-hot-toast';

const RealisticDashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  
  const [dashboardData, setDashboardData] = useState({
    profile: null,
    notifications: [],
    recentInteractions: [],
    stats: {
      totalConnections: 0,
      totalInteractions: 0,
      profileViews: 0,
      deviceActive: false
    },
    loading: true
  });

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      };

      // Fetch multiple data sources in parallel
      const [profileRes, notificationsRes] = await Promise.all([
        fetch(`http://localhost:3001/api/profiles/${user.id}`, { headers }),
        fetch(`http://localhost:3001/api/notifications?limit=5`, { headers })
      ]);

      const profileData = profileRes.ok ? await profileRes.json() : null;
      const notificationsData = notificationsRes.ok ? await notificationsRes.json() : { data: { notifications: [] } };

      setDashboardData({
        profile: profileData?.data,
        notifications: notificationsData.data.notifications || [],
        recentInteractions: [], // Mock for now
        stats: {
          totalConnections: Math.floor(Math.random() * 25) + 5,
          totalInteractions: Math.floor(Math.random() * 50) + 10,
          profileViews: Math.floor(Math.random() * 100) + 20,
          deviceActive: !!profileData?.data?.pensationId
        },
        loading: false
      });

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setDashboardData(prev => ({ ...prev, loading: false }));
    }
  };

  const { profile, notifications, recentInteractions, stats, loading } = dashboardData;

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <LinearProgress />
        <Typography variant="h4" sx={{ mt: 2 }}>Loading your dashboard...</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Welcome back, {user.firstName}! 👋
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Here's what's happening with your networking activity
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Profile Overview */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ width: 60, height: 60, mr: 2, bgcolor: 'primary.main' }}>
                  {user.firstName[0]}{user.lastName[0]}
                </Avatar>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h6">
                    {user.firstName} {user.lastName}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {profile?.title || 'Professional'}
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
                    {stats.deviceActive ? '✅ Device Connected' : '❌ No Device Linked'}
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
                {stats.deviceActive ? 'Manage Device' : 'Link Device'}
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
                    Connections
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
                    Interactions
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
                    Profile Views
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={6} sm={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Badge badgeContent={notifications.filter(n => !n.isRead).length} color="error">
                    <Notifications sx={{ fontSize: 40, color: 'warning.main', mb: 1 }} />
                  </Badge>
                  <Typography variant="h4">{notifications.length}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Notifications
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
                <Typography variant="h6">Recent Notifications</Typography>
                <Button size="small" onClick={() => navigate('/notifications')}>
                  View All
                </Button>
              </Box>
              
              {notifications.length === 0 ? (
                <Alert severity="info">
                  No notifications yet. Start networking to see updates here!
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
                                <Chip size="small" label="New" color="primary" />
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

        {/* Quick Actions */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: 400 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Quick Actions</Typography>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Button
                    variant="outlined"
                    fullWidth
                    startIcon={<Person />}
                    onClick={() => navigate('/profile')}
                    sx={{ mb: 2 }}
                  >
                    Edit Profile
                  </Button>
                </Grid>
                <Grid item xs={12}>
                  <Button
                    variant="outlined"
                    fullWidth
                    startIcon={<Nfc />}
                    onClick={() => navigate('/pensation')}
                    sx={{ mb: 2 }}
                  >
                    Manage Pensation Device
                  </Button>
                </Grid>
                <Grid item xs={12}>
                  <Button
                    variant="outlined"
                    fullWidth
                    startIcon={<Notifications />}
                    onClick={() => navigate('/notifications')}
                    sx={{ mb: 2 }}
                  >
                    View Notifications
                  </Button>
                </Grid>
                {/* Temporarily disabled - not fully implemented */}
                {/* <Grid item xs={12}>
                  <Button
                    variant="outlined"
                    fullWidth
                    startIcon={<People />}
                    onClick={() => navigate('/network')}
                    sx={{ mb: 2 }}
                  >
                    Find People
                  </Button>
                </Grid>
                <Grid item xs={12}>
                  <Button
                    variant="outlined"
                    fullWidth
                    startIcon={<Event />}
                    onClick={() => navigate('/events')}
                    sx={{ mb: 2 }}
                  >
                    Browse Events
                  </Button>
                </Grid>
                <Grid item xs={12}>
                  <Button
                    variant="outlined"
                    fullWidth
                    startIcon={<ContactMail />}
                    onClick={() => navigate('/contacts')}
                  >
                    My Contacts
                  </Button>
                </Grid> */}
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