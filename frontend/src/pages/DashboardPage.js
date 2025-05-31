import React from 'react';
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
  LinearProgress
} from '@mui/material';
import { 
  People,
  Event,
  ContactMail,
  TrendingUp,
  EventAvailable,
  PersonAdd,
  Notifications,
  Nfc
} from '@mui/icons-material';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import DeviceStatusAlert from '../components/DeviceStatusAlert';
import DeviceStatusCard from '../components/DeviceStatusCard';

const DashboardPage = () => {
  const { user } = useSelector((state) => state.auth);

  const stats = [
    { 
      label: 'Total Connections', 
      value: 127, 
      icon: <People />, 
      color: '#84DCC6',
      change: '+12%'
    },
    { 
      label: 'Events Attended', 
      value: 23, 
      icon: <Event />, 
      color: '#95A3B3',
      change: '+5%'
    },
    { 
      label: 'Pending Requests', 
      value: 8, 
      icon: <ContactMail />, 
      color: '#4B4E6D',
      change: 'New'
    },
    { 
      label: 'Profile Views', 
      value: 342, 
      icon: <TrendingUp />, 
      color: '#222222',
      change: '+18%'
    },
  ];

  const upcomingEvents = [
    { 
      id: 1, 
      title: 'Tech Networking Night', 
      date: '2024-03-15', 
      time: '18:00',
      attendees: 45 
    },
    { 
      id: 2, 
      title: 'Startup Pitch Day', 
      date: '2024-03-20', 
      time: '14:00',
      attendees: 120 
    },
    { 
      id: 3, 
      title: 'Design Workshop', 
      date: '2024-03-25', 
      time: '10:00',
      attendees: 30 
    },
  ];

  const recentConnections = [
    { 
      id: 1, 
      name: 'Sarah Johnson', 
      title: 'Product Manager at Tech Corp',
      avatar: null 
    },
    { 
      id: 2, 
      name: 'Michael Chen', 
      title: 'UX Designer at Creative Inc',
      avatar: null 
    },
    { 
      id: 3, 
      name: 'Emma Williams', 
      title: 'Software Engineer at StartupXYZ',
      avatar: null 
    },
  ];

  const profileCompletion = 75; // This would come from the user's profile data

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Welcome Section */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Welcome back, {user?.firstName}!
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Here's your networking summary for this month
        </Typography>
      </Box>

      {/* 📱 Device Status Alert */}
      <DeviceStatusAlert />

      {/* Stats Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card 
              elevation={0} 
              sx={{ 
                height: '100%',
                border: '1px solid #e0e0e0',
                transition: 'all 0.3s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 6px 20px rgba(0,0,0,0.1)'
                }
              }}
            >
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Box 
                    sx={{ 
                      p: 1, 
                      borderRadius: '12px', 
                      bgcolor: `${stat.color}20`,
                      color: stat.color,
                      mr: 2
                    }}
                  >
                    {stat.icon}
                  </Box>
                  <Box>
                    <Typography variant="h4" component="div">
                      {stat.value}
                    </Typography>
                    <Typography variant="caption" sx={{ color: stat.color }}>
                      {stat.change}
                    </Typography>
                  </Box>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  {stat.label}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Main Content Grid */}
      <Grid container spacing={3}>
        {/* Upcoming Events */}
        <Grid item xs={12} md={6}>
          <Paper elevation={0} sx={{ p: 3, height: '100%', border: '1px solid #e0e0e0' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6">
                <EventAvailable sx={{ mr: 1, verticalAlign: 'middle' }} />
                Upcoming Events
              </Typography>
              <Button component={Link} to="/events" size="small">
                View All
              </Button>
            </Box>
            <List>
              {upcomingEvents.map((event) => (
                <ListItem 
                  key={event.id}
                  sx={{ 
                    mb: 2, 
                    bgcolor: '#f8f9fa', 
                    borderRadius: 2,
                    '&:hover': {
                      bgcolor: '#e9ecef'
                    }
                  }}
                >
                  <ListItemText
                    primary={event.title}
                    secondary={
                      <Box>
                        <Typography variant="caption" component="div">
                          {event.date} at {event.time}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {event.attendees} attendees
                        </Typography>
                      </Box>
                    }
                  />
                  <Button 
                    component={Link} 
                    to={`/events/${event.id}`}
                    variant="outlined" 
                    size="small"
                  >
                    Details
                  </Button>
                </ListItem>
              ))}
            </List>
          </Paper>
        </Grid>

        {/* Recent Connections */}
        <Grid item xs={12} md={6}>
          <Paper elevation={0} sx={{ p: 3, height: '100%', border: '1px solid #e0e0e0' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6">
                <PersonAdd sx={{ mr: 1, verticalAlign: 'middle' }} />
                Recent Connections
              </Typography>
              <Button component={Link} to="/contacts" size="small">
                View All
              </Button>
            </Box>
            <List>
              {recentConnections.map((connection) => (
                <ListItem 
                  key={connection.id}
                  sx={{ 
                    mb: 2,
                    '&:hover': {
                      bgcolor: '#f8f9fa'
                    }
                  }}
                >
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: '#84DCC6' }}>
                      {connection.name.split(' ').map(n => n[0]).join('')}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={connection.name}
                    secondary={connection.title}
                  />
                  <Button 
                    component={Link} 
                    to={`/profile/${connection.id}`}
                    size="small"
                  >
                    View Profile
                  </Button>
                </ListItem>
              ))}
            </List>
          </Paper>
        </Grid>

        {/* 📱 Device Management Section */}
        <Grid item xs={12} md={6}>
          <Paper elevation={0} sx={{ p: 0, border: '1px solid #e0e0e0', borderRadius: 2 }}>
            <Box sx={{ p: 2, borderBottom: '1px solid #e0e0e0' }}>
              <Typography variant="h6">
                <Nfc sx={{ mr: 1, verticalAlign: 'middle' }} />
                NFC Device Status
              </Typography>
            </Box>
            <Box sx={{ p: 2 }}>
              <DeviceStatusCard variant="compact" />
            </Box>
          </Paper>
        </Grid>

        {/* Profile Completion */}
        <Grid item xs={12}>
          <Paper elevation={0} sx={{ p: 3, border: '1px solid #e0e0e0' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">
                Profile Completion
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {profileCompletion}% Complete
              </Typography>
            </Box>
            <LinearProgress 
              variant="determinate" 
              value={profileCompletion} 
              sx={{ 
                height: 10, 
                borderRadius: 5,
                bgcolor: '#e0e0e0',
                '& .MuiLinearProgress-bar': {
                  bgcolor: '#84DCC6'
                }
              }}
            />
            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                Complete your profile to stand out and connect better
              </Typography>
              <Button 
                component={Link} 
                to={`/profile/${user?.id}`} 
                variant="contained" 
                size="small"
              >
                Complete Profile
              </Button>
            </Box>
          </Paper>
        </Grid>

        {/* Recent Notifications */}
        <Grid item xs={12}>
          <Paper elevation={0} sx={{ p: 3, border: '1px solid #e0e0e0' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <Notifications sx={{ mr: 1 }} />
              <Typography variant="h6">
                Recent Notifications
              </Typography>
            </Box>
            <List>
              <ListItem sx={{ py: 1 }}>
                <ListItemText
                  primary="New connection request from David Lee"
                  secondary="2 hours ago"
                />
              </ListItem>
              <ListItem sx={{ py: 1 }}>
                <ListItemText
                  primary="You were mentioned in a discussion"
                  secondary="5 hours ago"
                />
              </ListItem>
              <ListItem sx={{ py: 1 }}>
                <ListItemText
                  primary="Reminder: Tech Networking Night is tomorrow"
                  secondary="1 day ago"
                />
              </ListItem>
            </List>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default DashboardPage;
