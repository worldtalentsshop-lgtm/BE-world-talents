import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent,
  CardActions,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Alert,
  CircularProgress
} from '@mui/material';
import {
  Nfc,
  Link as LinkIcon,
  History,
  Analytics,
  Share,
  People,
  Event,
  CheckCircle,
  Warning,
  Smartphone
} from '@mui/icons-material';
import pensationService from '../services/pensationService';
import profileService from '../services/profileService';
import toast from 'react-hot-toast';

const PensationPage = () => {
  const { user } = useSelector((state) => state.auth);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [linkDialog, setLinkDialog] = useState(false);
  const [pensationId, setPensationId] = useState('');
  const [pensationType, setPensationType] = useState('professional');
  const [interactions, setInteractions] = useState([]);
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    fetchUserProfile();
    fetchInteractions();
    fetchStats();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const response = await profileService.getProfile(user.id);
      setProfile(response.data.data);
    } catch (error) {
      toast.error('Error loading profile');
    } finally {
      setLoading(false);
    }
  };
  const fetchInteractions = async () => {
    try {
      const response = await pensationService.getInteractions({ limit: 10 });
      setInteractions(response.data.data.interactions);
    } catch (error) {
      console.error('Error fetching interactions:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await pensationService.getStats();
      setStats(response.data.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleLinkPensation = async () => {
    if (!pensationId.trim()) {
      toast.error('Please enter a valid Pensation ID');
      return;
    }

    try {
      await pensationService.linkPensation(pensationId, pensationType);
      toast.success('Pensation device linked successfully!');
      setLinkDialog(false);
      setPensationId('');
      fetchUserProfile();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error linking Pensation device');
    }
  };

  const handleTestConnection = async () => {
    if (!profile?.pensationId) {
      toast.error('No Pensation device linked');
      return;
    }

    try {
      await pensationService.verifyPensationId(profile.pensationId);
      toast.success('Pensation device is working correctly!');
    } catch (error) {
      toast.error('Pensation device verification failed');
    }
  };

  const getInteractionIcon = (type) => {
    switch (type) {
      case 'contact_exchange': return <People />;
      case 'profile_share': return <Share />;
      case 'event_checkin': return <Event />;
      case 'social_connect': return <LinkIcon />;
      default: return <Nfc />;
    }
  };

  if (loading) {
    return (
      <Container>
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom>
        Pensation Device Management
      </Typography>

      {/* Device Status Card */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Nfc sx={{ mr: 2, fontSize: 40, color: profile?.pensationId ? '#4caf50' : '#f44336' }} />
                <Box>
                  <Typography variant="h6">
                    {profile?.pensationId ? 'Device Connected' : 'No Device Linked'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {profile?.pensationId ? `ID: ${profile.pensationId}` : 'Link your Pensation device to start networking'}
                  </Typography>
                </Box>
              </Box>
              
              {profile?.pensationId && (
                <Chip 
                  label={profile.pensationType || 'professional'} 
                  color="primary" 
                  size="small"
                  sx={{ mb: 2 }}
                />
              )}
              
              <Box sx={{ display: 'flex', gap: 2 }}>
                {!profile?.pensationId ? (
                  <Button 
                    variant="contained" 
                    onClick={() => setLinkDialog(true)}
                    startIcon={<LinkIcon />}
                  >
                    Link Device
                  </Button>
                ) : (
                  <>
                    <Button 
                      variant="outlined" 
                      onClick={handleTestConnection}
                      startIcon={<CheckCircle />}
                    >
                      Test Connection
                    </Button>
                    <Button 
                      variant="contained" 
                      onClick={() => setLinkDialog(true)}
                      startIcon={<LinkIcon />}
                    >
                      Change Device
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
                Networking Statistics
              </Typography>
              {stats ? (
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">Total Interactions:</Typography>
                    <Typography variant="body2" fontWeight="bold">{stats.totalInteractions}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">Unique Contacts:</Typography>
                    <Typography variant="body2" fontWeight="bold">{stats.uniqueContacts}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">Profile Shares:</Typography>
                    <Typography variant="body2" fontWeight="bold">{stats.interactionsByType?.profile_share || 0}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">Event Check-ins:</Typography>
                    <Typography variant="body2" fontWeight="bold">{stats.interactionsByType?.event_checkin || 0}</Typography>
                  </Box>
                </Box>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No statistics available yet
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Interactions */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Interactions
              </Typography>
              {interactions.length > 0 ? (
                <List>
                  {interactions.slice(0, 5).map((interaction, index) => (
                    <React.Fragment key={interaction.id}>
                      <ListItem>
                        <ListItemIcon>
                          {getInteractionIcon(interaction.interactionType)}
                        </ListItemIcon>
                        <ListItemText
                          primary={interaction.interactionType.replace('_', ' ').toUpperCase()}
                          secondary={`${new Date(interaction.createdAt).toLocaleDateString()} at ${new Date(interaction.createdAt).toLocaleTimeString()}`}
                        />
                        <Chip 
                          label={interaction.success ? 'Success' : 'Failed'} 
                          color={interaction.success ? 'success' : 'error'}
                          size="small"
                        />
                      </ListItem>
                      {index < Math.min(interactions.length, 5) - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No interactions yet. Start networking with your Pensation device!
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Instructions Card */}
        <Grid item xs={12}>
          <Alert severity="info" sx={{ mb: 2 }}>
            <Typography variant="h6" gutterBottom>
              How to use your Pensation device:
            </Typography>
            <Typography variant="body2" component="div">
              <ol>
                <li>Link your Pensation device using the unique ID provided with your device</li>
                <li>Enable NFC on your smartphone</li>
                <li>Tap your Pensation device on another user's NFC-enabled device to exchange contacts</li>
                <li>Use it at events for quick check-ins and networking</li>
                <li>View your networking statistics and interaction history here</li>
              </ol>
            </Typography>
          </Alert>
        </Grid>
      </Grid>

      {/* Link Device Dialog */}
      <Dialog open={linkDialog} onClose={() => setLinkDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {profile?.pensationId ? 'Change Pensation Device' : 'Link Pensation Device'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1 }}>
            <TextField
              fullWidth
              label="Pensation Device ID"
              value={pensationId}
              onChange={(e) => setPensationId(e.target.value)}
              placeholder="Enter the ID found on your Pensation device"
              sx={{ mb: 3 }}
            />
            
            <FormControl fullWidth>
              <InputLabel>Device Type</InputLabel>
              <Select
                value={pensationType}
                onChange={(e) => setPensationType(e.target.value)}
                label="Device Type"
              >
                <MenuItem value="professional">Professional</MenuItem>
                <MenuItem value="kids">Kids</MenuItem>
                <MenuItem value="kids-plus">Kids Plus</MenuItem>
              </Select>
            </FormControl>
            
            {profile?.pensationId && (
              <Alert severity="warning" sx={{ mt: 2 }}>
                Changing your device will unlink your current Pensation ID: {profile.pensationId}
              </Alert>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setLinkDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleLinkPensation}>
            {profile?.pensationId ? 'Change Device' : 'Link Device'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default PensationPage;
