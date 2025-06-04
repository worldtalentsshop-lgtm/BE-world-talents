import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Avatar,
  Box,
  Button,
  Chip,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Tab,
  Tabs,
  Alert
} from '@mui/material';
import {
  Edit,
  Email,
  Phone,
  LocationOn,
  Link as LinkIcon,
  LinkedIn,
  Twitter,
  Instagram,
  Devices
} from '@mui/icons-material';
import profileService from '../services/profileService';
import ProfilePictureUpload from '../components/profile/ProfilePictureUpload';
import DeviceTemplateDisplay from '../components/common/DeviceTemplateDisplay';
import toast from 'react-hot-toast';

const ProfilePage = () => {
  const { userId } = useParams();
  const { user: currentUser } = useSelector((state) => state.auth);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [skillInput, setSkillInput] = useState('');
  const [interestInput, setInterestInput] = useState('');

  const isOwnProfile = !userId || userId === currentUser?.externalId || userId === currentUser?.id?.toString();

  useEffect(() => {
    fetchProfile();
  }, [userId]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const id = userId || currentUser.id;
      const response = await profileService.getProfile(id);
      setProfile(response.data.data);
    } catch (error) {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (updatedData) => {
    try {
      console.log('📝 ProfilePage: Updating profile with data:', updatedData);
      await profileService.updateProfile(currentUser.id, updatedData);
      toast.success('Profile updated successfully');
      fetchProfile();
      setEditMode(false);
    } catch (error) {
      console.error('❌ ProfilePage: Update error:', error);
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Failed to update profile';
      toast.error(errorMessage);
    }
  };

  const handleAddSkill = async () => {
    if (!skillInput.trim()) return;
    
    try {
      const updatedSkills = [...(profile.skills || []), skillInput];
      await handleUpdateProfile({ skills: updatedSkills });
      setSkillInput('');
    } catch (error) {
      toast.error('Failed to add skill');
    }
  };

  const handleRemoveSkill = async (skill) => {
    try {
      const updatedSkills = profile.skills.filter(s => s !== skill);
      await handleUpdateProfile({ skills: updatedSkills });
    } catch (error) {
      toast.error('Failed to remove skill');
    }
  };

  const handleAddInterest = async () => {
    if (!interestInput.trim()) return;
    
    try {
      const updatedInterests = [...(profile.interests || []), interestInput];
      await handleUpdateProfile({ interests: updatedInterests });
      setInterestInput('');
    } catch (error) {
      toast.error('Failed to add interest');
    }
  };

  const handleRemoveInterest = async (interest) => {
    try {
      const updatedInterests = profile.interests.filter(i => i !== interest);
      await handleUpdateProfile({ interests: updatedInterests });
    } catch (error) {
      toast.error('Failed to remove interest');
    }
  };

  const handlePictureUpdate = (updatedProfile) => {
    setProfile(updatedProfile);
  };

  const EditProfileDialog = () => {
    const [formData, setFormData] = useState({
      bio: profile.bio || '',
      title: profile.title || '',
      company: profile.company || '',
      location: profile.location || '',
      website: profile.website || '',
      linkedin: profile.linkedin || '',
      twitter: profile.twitter || '',
      instagram: profile.instagram || ''
    });

    return (
      <Dialog open={editMode} onClose={() => setEditMode(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Profile</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Bio"
                name="bio"
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Title"
                name="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Company"
                name="company"
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Location"
                name="location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Website"
                name="website"
                value={formData.website}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="LinkedIn"
                name="linkedin"
                value={formData.linkedin}
                onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Twitter"
                name="twitter"
                value={formData.twitter}
                onChange={(e) => setFormData({ ...formData, twitter: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Instagram"
                name="instagram"
                value={formData.instagram}
                onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditMode(false)}>Cancel</Button>
          <Button 
            variant="contained" 
            onClick={() => handleUpdateProfile(formData)}
          >
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>
    );
  };

  if (loading) {
    return <Container>Loading...</Container>;
  }

  return (
    <DeviceTemplateDisplay 
      template={profile?.templateInfo} 
      userProfile={profile}
    >
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Grid container spacing={3}>
          {/* Profile Header */}
          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <ProfilePictureUpload
                  userId={currentUser?.id}
                  currentPicture={profile?.profilePicture}
                  userInitials={`${profile?.user?.firstName?.[0] || ''}${profile?.user?.lastName?.[0] || ''}`}
                  onPictureUpdate={handlePictureUpdate}
                  size={120}
                  editable={isOwnProfile}
                />
                <Box sx={{ flexGrow: 1, ml: 3 }}>
                  <Typography variant="h4" gutterBottom>
                    {profile?.user?.firstName} {profile?.user?.lastName}
                  </Typography>
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    {profile?.title || 'No title set'}
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    {profile?.company || 'No company set'}
                  </Typography>
                </Box>
                {isOwnProfile && (
                  <Button
                    variant="contained"
                    startIcon={<Edit />}
                    onClick={() => setEditMode(true)}
                  >
                    Edit Profile
                  </Button>
                )}
              </Box>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={3}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <LocationOn sx={{ mr: 1, color: 'text.secondary' }} />
                  <Typography variant="body2" color="text.secondary">
                    {profile?.location || 'No location set'}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Email sx={{ mr: 1, color: 'text.secondary' }} />
                  <Typography variant="body2" color="text.secondary">
                    {profile?.user?.email}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Phone sx={{ mr: 1, color: 'text.secondary' }} />
                  <Typography variant="body2" color="text.secondary">
                    {profile?.user?.phoneNumber || 'No phone set'}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <LinkIcon sx={{ mr: 1, color: 'text.secondary' }} />
                  <Typography variant="body2" color="text.secondary">
                    {profile?.website || 'No website set'}
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        {/* Profile Content */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)}>
              <Tab label="About" />
              <Tab label="Skills & Interests" />
              {isOwnProfile && <Tab label="Pensation" />}
              <Tab label="Activity" />
            </Tabs>

            {activeTab === 0 && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="h6" gutterBottom>Bio</Typography>
                <Typography variant="body1" paragraph>
                  {profile?.bio || 'No bio added yet.'}
                </Typography>

                <Divider sx={{ my: 3 }} />

                <Typography variant="h6" gutterBottom>Social Links</Typography>
                <List>
                  {profile?.linkedin && (
                    <ListItem>
                      <ListItemIcon>
                        <LinkedIn />
                      </ListItemIcon>
                      <ListItemText primary="LinkedIn" secondary={profile.linkedin} />
                    </ListItem>
                  )}
                  {profile?.twitter && (
                    <ListItem>
                      <ListItemIcon>
                        <Twitter />
                      </ListItemIcon>
                      <ListItemText primary="Twitter" secondary={profile.twitter} />
                    </ListItem>
                  )}
                  {profile?.instagram && (
                    <ListItem>
                      <ListItemIcon>
                        <Instagram />
                      </ListItemIcon>
                      <ListItemText primary="Instagram" secondary={profile.instagram} />
                    </ListItem>
                  )}
                </List>
              </Box>
            )}

            {activeTab === 1 && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="h6" gutterBottom>Skills</Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
                  {profile?.skills?.map((skill, index) => (
                    <Chip
                      key={index}
                      label={skill}
                      onDelete={isOwnProfile ? () => handleRemoveSkill(skill) : null}
                      sx={{ bgcolor: '#84DCC6' }}
                    />
                  ))}
                </Box>
                {isOwnProfile && (
                  <Box sx={{ display: 'flex', gap: 1, mb: 4 }}>
                    <TextField
                      size="small"
                      placeholder="Add a skill"
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleAddSkill()}
                    />
                    <Button variant="contained" size="small" onClick={handleAddSkill}>
                      Add
                    </Button>
                  </Box>
                )}

                <Typography variant="h6" gutterBottom>Interests</Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
                  {profile?.interests?.map((interest, index) => (
                    <Chip
                      key={index}
                      label={interest}
                      onDelete={isOwnProfile ? () => handleRemoveInterest(interest) : null}
                      sx={{ bgcolor: '#95A3B3' }}
                    />
                  ))}
                </Box>
                {isOwnProfile && (
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <TextField
                      size="small"
                      placeholder="Add an interest"
                      value={interestInput}
                      onChange={(e) => setInterestInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleAddInterest()}
                    />
                    <Button variant="contained" size="small" onClick={handleAddInterest}>
                      Add
                    </Button>
                  </Box>
                )}
              </Box>
            )}

            {activeTab === 2 && isOwnProfile && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="h6" gutterBottom>Pensation Device</Typography>
                {profile?.pensationId ? (
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Typography variant="body1">Device ID: {profile.pensationId}</Typography>
                      <Chip 
                        label={profile.pensationType || 'professional'} 
                        color="primary" 
                        size="small" 
                        sx={{ ml: 2 }}
                      />
                    </Box>
                    <Typography variant="body2" color="text.secondary" paragraph>
                      Your Pensation device is linked and ready for networking!
                    </Typography>
                    
                    {/* Mostrar template si está disponible */}
                    {profile.templateInfo && (
                      <Box sx={{ mt: 3, mb: 3 }}>
                        <Alert severity="info" sx={{ mb: 2 }}>
                          <Typography variant="body2">
                            <Devices sx={{ mr: 1, verticalAlign: 'middle' }} />
                            <strong>Device Template Active:</strong> {profile.templateInfo.name}
                          </Typography>
                        </Alert>
                        
                        <DeviceTemplateDisplay 
                          template={profile.templateInfo}
                          userProfile={profile}
                        />
                      </Box>
                    )}
                    
                    <Button 
                      variant="outlined" 
                      component={Link} 
                      to="/pensation"
                    >
                      Manage Device
                    </Button>
                  </Box>
                ) : (
                  <Box>
                    <Typography variant="body2" color="text.secondary" paragraph>
                      No Pensation device linked. Connect your device to start networking instantly!
                    </Typography>
                    <Button 
                      variant="contained" 
                      component={Link} 
                      to="/pensation"
                    >
                      Link Pensation Device
                    </Button>
                  </Box>
                )}
              </Box>
            )}

            {activeTab === (isOwnProfile ? 3 : 2) && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="body1" color="text.secondary">
                  Activity feed coming soon...
                </Typography>
              </Box>
            )}
          </Paper>
        </Grid>

        {editMode && <EditProfileDialog />}
      </Grid>
    </Container>
    </DeviceTemplateDisplay>
  );
};

export default ProfilePage;