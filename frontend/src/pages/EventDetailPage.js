import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  Grid,
  Chip,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Divider,
  Card,
  CardContent,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField
} from '@mui/material';
import {
  Event as EventIcon,
  LocationOn,
  People,
  Share,
  Favorite,
  FavoriteBorder,
  CheckCircle,
  Cancel
} from '@mui/icons-material';
import { format } from 'date-fns';
import { useSelector } from 'react-redux';
import eventService from '../services/eventService';
import toast from 'react-hot-toast';

const EventDetailPage = () => {
  const { eventId } = useParams();
  const { user } = useSelector((state) => state.auth);
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRegistered, setIsRegistered] = useState(false);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    fetchEventDetails();
  }, [eventId]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchEventDetails = async () => {
    setLoading(true);
    try {
      const response = await eventService.getEventById(eventId);
      setEvent(response.data.data);
      
      // Check if user is registered
      const attendee = response.data.data.attendees?.find(a => a.id === user.id);
      setIsRegistered(!!attendee);
    } catch (error) {
      toast.error('Failed to load event details');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    try {
      if (isRegistered) {
        await eventService.unregisterFromEvent(eventId);
        toast.success('Unregistered from event');
        setIsRegistered(false);
      } else {
        await eventService.registerForEvent(eventId);
        toast.success('Successfully registered for event');
        setIsRegistered(true);
      }
      fetchEventDetails();
    } catch (error) {
      toast.error(isRegistered ? 'Failed to unregister' : 'Failed to register');
    }
  };

  const handleShare = () => {
    setShowShareDialog(true);
  };

  const copyEventLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Event link copied to clipboard');
    setShowShareDialog(false);
  };

  if (loading) {
    return <Container>Loading...</Container>;
  }

  if (!event) {
    return <Container>Event not found</Container>;
  }

  const isOrganizer = event.organizerId === user.id;
  const isFull = event.maxAttendees && event.currentAttendees >= event.maxAttendees;
  const isPastEvent = new Date(event.endDate) < new Date();

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          {/* Event Header */}
          <Paper sx={{ p: 4, mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
              <Box>
                <Typography variant="h4" gutterBottom>
                  {event.title}
                </Typography>
                <Chip 
                  label={event.category} 
                  sx={{ bgcolor: '#84DCC6', color: '#222222' }}
                />
              </Box>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <IconButton onClick={() => setIsFavorite(!isFavorite)}>
                  {isFavorite ? <Favorite color="error" /> : <FavoriteBorder />}
                </IconButton>
                <IconButton onClick={handleShare}>
                  <Share />
                </IconButton>
              </Box>
            </Box>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <EventIcon sx={{ mr: 1, color: 'text.secondary' }} />
                  <Box>
                    <Typography variant="body2" color="text.secondary">Date & Time</Typography>
                    <Typography variant="body1">
                      {format(new Date(event.startDate), 'MMM dd, yyyy')}
                    </Typography>
                    <Typography variant="body2">
                      {format(new Date(event.startDate), 'HH:mm')} - {format(new Date(event.endDate), 'HH:mm')}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <LocationOn sx={{ mr: 1, color: 'text.secondary' }} />
                  <Box>
                    <Typography variant="body2" color="text.secondary">Location</Typography>
                    <Typography variant="body1">
                      {event.isOnline ? 'Online Event' : event.location}
                    </Typography>
                    {event.isOnline && event.onlineLink && (
                      <Typography 
                        variant="body2" 
                        color="primary"
                        sx={{ cursor: 'pointer' }}
                        onClick={() => window.open(event.onlineLink, '_blank')}
                      >
                        Join Online
                      </Typography>
                    )}
                  </Box>
                </Box>
              </Grid>
            </Grid>

            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <People sx={{ mr: 1, color: 'text.secondary' }} />
              <Typography variant="body1">
                {event.currentAttendees} / {event.maxAttendees || '∞'} attendees
              </Typography>
              {event.price > 0 && (
                <Typography variant="body1" sx={{ ml: 3 }}>
                  Price: ${event.price} {event.currency}
                </Typography>
              )}
            </Box>

            <Box sx={{ display: 'flex', gap: 2 }}>
              {!isOrganizer && (
                <Button
                  variant="contained"
                  size="large"
                  disabled={isPastEvent || (isFull && !isRegistered)}
                  onClick={handleRegister}
                  startIcon={isRegistered ? <Cancel /> : <CheckCircle />}
                  sx={{
                    bgcolor: isRegistered ? '#95A3B3' : '#84DCC6',
                    '&:hover': {
                      bgcolor: isRegistered ? '#7a8a9a' : '#6cb8a6'
                    }
                  }}
                >
                  {isRegistered ? 'Cancel Registration' : 'Register'}
                </Button>
              )}
              {isOrganizer && (
                <Button
                  variant="contained"
                  size="large"
                  onClick={() => {/* Navigate to edit */}}
                >
                  Edit Event
                </Button>
              )}
            </Box>
          </Paper>

          {/* Description */}
          <Paper sx={{ p: 4, mb: 3 }}>
            <Typography variant="h5" gutterBottom>
              About this Event
            </Typography>
            <Typography variant="body1" paragraph>
              {event.description || 'No description provided.'}
            </Typography>
            
            {event.tags && event.tags.length > 0 && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="h6" gutterBottom>Tags</Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {event.tags.map((tag, index) => (
                    <Chip key={index} label={tag} variant="outlined" />
                  ))}
                </Box>
              </Box>
            )}
          </Paper>

          {/* Attendees List (for organizer) */}
          {isOrganizer && event.attendees && (
            <Paper sx={{ p: 4 }}>
              <Typography variant="h5" gutterBottom>
                Attendees ({event.attendees.length})
              </Typography>
              <List>
                {event.attendees.map((attendee) => (
                  <React.Fragment key={attendee.id}>
                    <ListItem>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: '#84DCC6' }}>
                          {attendee.firstName[0]}{attendee.lastName[0]}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={`${attendee.firstName} ${attendee.lastName}`}
                        secondary={attendee.email}
                      />
                      {attendee.EventAttendee?.checkedInAt && (
                        <CheckCircle color="success" />
                      )}
                    </ListItem>
                    <Divider variant="inset" component="li" />
                  </React.Fragment>
                ))}
              </List>
            </Paper>
          )}
        </Grid>

        {/* Sidebar */}
        <Grid item xs={12} md={4}>
          {/* Organizer Info */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Organizer
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: '#84DCC6', mr: 2 }}>
                  {event.organizer.firstName[0]}{event.organizer.lastName[0]}
                </Avatar>
                <Box>
                  <Typography variant="body1">
                    {event.organizer.firstName} {event.organizer.lastName}
                  </Typography>
                  <Button size="small" color="primary">
                    View Profile
                  </Button>
                </Box>
              </Box>
            </CardContent>
          </Card>

          {/* Event Stats */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Event Stats
              </Typography>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Registration Deadline
                </Typography>
                <Typography variant="body1">
                  {event.registrationDeadline ? 
                    format(new Date(event.registrationDeadline), 'MMM dd, yyyy') : 
                    'No deadline'
                  }
                </Typography>
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Pensation Enabled
                </Typography>
                <Typography variant="body1">
                  {event.pensationEnabled ? 'Yes' : 'No'}
                </Typography>
              </Box>
            </CardContent>
          </Card>

          {/* Similar Events */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Similar Events
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Coming soon...
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Share Dialog */}
      <Dialog open={showShareDialog} onClose={() => setShowShareDialog(false)}>
        <DialogTitle>Share Event</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            value={window.location.href}
            InputProps={{
              readOnly: true,
            }}
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowShareDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={copyEventLink}>
            Copy Link
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default EventDetailPage;