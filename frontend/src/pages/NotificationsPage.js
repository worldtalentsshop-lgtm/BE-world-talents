import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Button,
  Box,
  Chip,
  Divider,
  Alert,
  Paper,
  Tab,
  Tabs
} from '@mui/material';
import {
  Person,
  CheckCircle,
  Event,
  Nfc,
  Notifications
} from '@mui/icons-material';
import { useNotifications } from '../contexts/NotificationContext';
import toast from 'react-hot-toast';

const NotificationsPage = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [allNotifications, setAllNotifications] = useState([]);
  const { 
    notifications: contextNotifications, 
    loading, 
    markAsRead, 
    refreshNotifications 
  } = useNotifications();

  useEffect(() => {
    // Fetch all notifications (not just the 5 from context)
    fetchAllNotifications();
  }, []);

  const fetchAllNotifications = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/notifications?limit=50', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setAllNotifications(data.data.notifications || []);
        console.log('📱 Fetched notifications:', data.data.notifications?.length);
      } else {
        console.error('❌ Failed to fetch notifications:', response.status);
      }
    } catch (error) {
      console.error('❌ Error fetching notifications:', error);
    }
  };

  // Determine which notifications to show based on active tab
  const displayNotifications = activeTab === 1 
    ? allNotifications.filter(n => !n.isRead)
    : allNotifications;

  const handleMarkAsRead = async (notificationId) => {
    const success = await markAsRead(notificationId);
    if (success) {
      // Update local state too
      setAllNotifications(prev => 
        prev.map(n => n.id === notificationId ? { ...n, isRead: true } : n)
      );
    } else {
      toast.error('Failed to mark notification as read');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/notifications/read-all', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        toast.success('All notifications marked as read');
        fetchAllNotifications();
        refreshNotifications(); // Update context too
      }
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      toast.error('Failed to mark all as read');
    }
  };

  const handleConnectionAction = async (notificationId, action) => {
    try {
      const response = await fetch(`http://localhost:3001/api/notifications/${notificationId}/connection-action`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ action })
      });
      
      if (response.ok) {
        toast.success(`Connection ${action}ed successfully!`);
        fetchAllNotifications(); // Refresh local data
        refreshNotifications(); // Update context
      } else {
        const data = await response.json();
        toast.error(data.error || `Failed to ${action} connection`);
      }
    } catch (error) {
      console.error('Error handling connection action:', error);
      toast.error('Failed to process request');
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

  const getNotificationColor = (type) => {
    switch (type) {
      case 'connection_request': return 'primary.main';
      case 'connection_accepted': return 'success.main';
      case 'event_invitation': return 'info.main';
      case 'pensation_interaction': return 'secondary.main';
      default: return 'grey.500';
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Notifications</Typography>
        <Button variant="outlined" onClick={handleMarkAllAsRead}>
          Mark All as Read
        </Button>
      </Box>

      <Paper sx={{ mb: 3 }}>
        <Tabs 
          value={activeTab} 
          onChange={(e, newValue) => setActiveTab(newValue)}
          variant="fullWidth"
        >
          <Tab label="All Notifications" />
          <Tab label="Unread Only" />
        </Tabs>
      </Paper>

      {loading ? (
        <Typography>Loading notifications...</Typography>
      ) : displayNotifications.length === 0 ? (
        <Alert severity="info">
          {activeTab === 1 ? 'No unread notifications' : 'No notifications yet. Start networking to see updates here!'}
        </Alert>
      ) : (
        <Paper>
          <List>
            {displayNotifications.map((notification, index) => (
              <React.Fragment key={notification.id}>
                <ListItem
                  alignItems="flex-start"
                  sx={{ 
                    bgcolor: notification.isRead ? 'transparent' : 'action.hover',
                    py: 2
                  }}
                >
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: getNotificationColor(notification.type) }}>
                      {getNotificationIcon(notification.type)}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <Typography variant="h6" sx={{ flex: 1 }}>
                          {notification.title}
                        </Typography>
                        {!notification.isRead && (
                          <Chip size="small" label="New" color="primary" />
                        )}
                      </Box>
                    }
                    secondary={
                      <Box>
                        <Typography variant="body1" color="text.primary" sx={{ mb: 1 }}>
                          {notification.message}
                        </Typography>
                        
                        {notification.fromUser && (
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                            From: {notification.fromUser.firstName} {notification.fromUser.lastName}
                          </Typography>
                        )}
                        
                        <Typography variant="caption" color="text.secondary">
                          {new Date(notification.createdAt).toLocaleString()}
                        </Typography>
                        
                        {/* Connection Request Actions */}
                        {notification.type === 'connection_request' && 
                         notification.isActionRequired && 
                         !notification.data?.actionTaken && (
                          <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
                            <Button
                              variant="contained"
                              onClick={() => handleConnectionAction(notification.id, 'accept')}
                            >
                              Accept Connection
                            </Button>
                            <Button
                              variant="outlined"
                              onClick={() => handleConnectionAction(notification.id, 'reject')}
                            >
                              Decline
                            </Button>
                          </Box>
                        )}
                        
                        {/* Mark as Read Button */}
                        {!notification.isRead && (
                          <Box sx={{ mt: 2 }}>
                            <Button
                              size="small"
                              variant="text"
                              onClick={() => handleMarkAsRead(notification.id)}
                            >
                              Mark as Read
                            </Button>
                          </Box>
                        )}
                      </Box>
                    }
                  />
                </ListItem>
                {index < displayNotifications.length - 1 && <Divider />}
              </React.Fragment>
            ))}
          </List>
        </Paper>
      )}
    </Container>
  );
};

export default NotificationsPage;