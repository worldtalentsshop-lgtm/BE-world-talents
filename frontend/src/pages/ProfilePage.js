import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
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

// Componente EditProfileDialog movido fuera del render para evitar recreación
const EditProfileDialog = ({ open, onClose, profile, onUpdate }) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    bio: profile?.bio || '',
    title: profile?.title || '',
    company: profile?.company || '',
    location: profile?.location || '',
    website: profile?.website || '',
    linkedin: profile?.linkedin || '',
    twitter: profile?.twitter || '',
    instagram: profile?.instagram || ''
  });

  // Actualizar formData cuando cambie el profile
  useEffect(() => {
    if (profile) {
      setFormData({
        bio: profile.bio || '',
        title: profile.title || '',
        company: profile.company || '',
        location: profile.location || '',
        website: profile.website || '',
        linkedin: profile.linkedin || '',
        twitter: profile.twitter || '',
        instagram: profile.instagram || ''
      });
    }
  }, [profile]);

  // Optimizar handlers con useCallback
  const handleInputChange = useCallback((field) => (e) => {
    setFormData(prev => ({ ...prev, [field]: e.target.value }));
  }, []);

  const handleSave = useCallback(() => {
    onUpdate(formData);
  }, [formData, onUpdate]);

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="sm" 
      fullWidth
      PaperProps={{
        sx: {
          backgroundColor: 'background.paper',
          color: 'text.primary'
        }
      }}
    >
      <DialogTitle>{t('profile.editProfile')}</DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              multiline
              rows={3}
              label={t('profile.bio')}
              name="bio"
              value={formData.bio}
              onChange={handleInputChange('bio')}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label={t('profile.title')}
              name="title"
              value={formData.title}
              onChange={handleInputChange('title')}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label={t('profile.company')}
              name="company"
              value={formData.company}
              onChange={handleInputChange('company')}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label={t('profile.location')}
              name="location"
              value={formData.location}
              onChange={handleInputChange('location')}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label={t('profile.website')}
              name="website"
              value={formData.website}
              onChange={handleInputChange('website')}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label={t('profile.linkedin')}
              name="linkedin"
              value={formData.linkedin}
              onChange={handleInputChange('linkedin')}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label={t('profile.twitter')}
              name="twitter"
              value={formData.twitter}
              onChange={handleInputChange('twitter')}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label={t('profile.instagram')}
              name="instagram"
              value={formData.instagram}
              onChange={handleInputChange('instagram')}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('common.cancel')}</Button>
        <Button 
          variant="contained" 
          onClick={handleSave}
        >
          {t('profile.saveChanges')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const ProfilePage = () => {
  const { t } = useTranslation();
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

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    try {
      const id = userId || currentUser.id;
      const response = await profileService.getProfile(id);
      setProfile(response.data.data);
    } catch (error) {
      toast.error(t('profile.loadError'));
    } finally {
      setLoading(false);
    }
  }, [userId, currentUser.id]);

  const handleUpdateProfile = useCallback(async (updatedData) => {
    try {
      console.log('📝 ProfilePage: Updating profile with data:', updatedData);
      await profileService.updateProfile(currentUser.id, updatedData);
      toast.success(t('profile.updateSuccess'));
      fetchProfile();
      setEditMode(false);
    } catch (error) {
      console.error('❌ ProfilePage: Update error:', error);
      const errorMessage = error.response?.data?.error || error.response?.data?.message || t('profile.updateError');
      toast.error(errorMessage);
    }
  }, [currentUser.id, fetchProfile]);

  const handleAddSkill = useCallback(async () => {
    if (!skillInput.trim() || !profile) return;
    
    try {
      const updatedSkills = [...(profile.skills || []), skillInput];
      await handleUpdateProfile({ skills: updatedSkills });
      setSkillInput('');
    } catch (error) {
      toast.error(t('profile.addSkillError'));
    }
  }, [skillInput, profile?.skills, handleUpdateProfile]);

  const handleRemoveSkill = useCallback(async (skill) => {
    if (!profile?.skills) return;
    
    try {
      const updatedSkills = profile.skills.filter(s => s !== skill);
      await handleUpdateProfile({ skills: updatedSkills });
    } catch (error) {
      toast.error(t('profile.removeSkillError'));
    }
  }, [profile?.skills, handleUpdateProfile]);

  const handleAddInterest = useCallback(async () => {
    if (!interestInput.trim() || !profile) return;
    
    try {
      const updatedInterests = [...(profile.interests || []), interestInput];
      await handleUpdateProfile({ interests: updatedInterests });
      setInterestInput('');
    } catch (error) {
      toast.error(t('profile.addInterestError'));
    }
  }, [interestInput, profile?.interests, handleUpdateProfile]);

  const handleRemoveInterest = useCallback(async (interest) => {
    if (!profile?.interests) return;
    
    try {
      const updatedInterests = profile.interests.filter(i => i !== interest);
      await handleUpdateProfile({ interests: updatedInterests });
    } catch (error) {
      toast.error(t('profile.removeInterestError'));
    }
  }, [profile?.interests, handleUpdateProfile]);

  const handlePictureUpdate = useCallback((updatedProfile) => {
    setProfile(updatedProfile);
  }, []);

  // Optimizar input handlers con useCallback
  const handleSkillInputChange = useCallback((e) => {
    setSkillInput(e.target.value);
  }, []);

  const handleInterestInputChange = useCallback((e) => {
    setInterestInput(e.target.value);
  }, []);

  const handleSkillKeyPress = useCallback((e) => {
    if (e.key === 'Enter') {
      handleAddSkill();
    }
  }, [handleAddSkill]);

  const handleInterestKeyPress = useCallback((e) => {
    if (e.key === 'Enter') {
      handleAddInterest();
    }
  }, [handleAddInterest]);

  const handleTabChange = useCallback((e, v) => {
    setActiveTab(v);
  }, []);

  const handleEditClick = useCallback(() => {
    setEditMode(true);
  }, []);

  const handleEditClose = useCallback(() => {
    setEditMode(false);
  }, []);

  // Memoizar chips para evitar re-renders innecesarios
  const skillChips = useMemo(() => {
    if (!profile?.skills) return [];
    
    return profile.skills.map((skill, index) => (
      <Chip
        key={`skill-${index}-${skill}`}
        label={skill}
        onDelete={isOwnProfile ? () => handleRemoveSkill(skill) : null}
        sx={{ bgcolor: '#84DCC6' }}
      />
    ));
  }, [profile?.skills, isOwnProfile, handleRemoveSkill]);

  const interestChips = useMemo(() => {
    if (!profile?.interests) return [];
    
    return profile.interests.map((interest, index) => (
      <Chip
        key={`interest-${index}-${interest}`}
        label={interest}
        onDelete={isOwnProfile ? () => handleRemoveInterest(interest) : null}
        sx={{ bgcolor: '#95A3B3' }}
      />
    ));
  }, [profile?.interests, isOwnProfile, handleRemoveInterest]);

  if (loading) {
    return <Container>{t('common.loading')}</Container>;
  }

  if (!profile) {
    return <Container>{t('profile.notFound')}</Container>;
  }

  return (
    <DeviceTemplateDisplay 
      template={profile?.templateInfo} 
      userProfile={profile}
    >
      <Box sx={{ 
        minHeight: '100vh',
        backgroundColor: 'background.default'
      }}>
        <Container maxWidth="lg" sx={{ py: 4 }}>
        <Grid container spacing={3}>
          {/* Profile Header */}
          <Grid item xs={12}>
            <Paper sx={{ 
              p: 3,
              backgroundColor: 'background.paper',
              color: 'text.primary'
            }}>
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
                    {profile?.title || t('profile.noTitleSet')}
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    {profile?.company || t('profile.noCompanySet')}
                  </Typography>
                </Box>
                {isOwnProfile && (
                  <Button
                    variant="contained"
                    startIcon={<Edit />}
                    onClick={handleEditClick}
                  >
                    {t('profile.editProfile')}
                  </Button>
                )}
              </Box>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={3}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <LocationOn sx={{ mr: 1, color: 'text.secondary' }} />
                  <Typography variant="body2" color="text.secondary">
                    {profile?.location || t('profile.noLocationSet')}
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
                    {profile?.user?.phoneNumber || t('profile.noPhoneSet')}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <LinkIcon sx={{ mr: 1, color: 'text.secondary' }} />
                  <Typography variant="body2" color="text.secondary">
                    {profile?.website || t('profile.noWebsiteSet')}
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        {/* Profile Content */}
        <Grid item xs={12}>
          <Paper sx={{ 
            p: 3,
            backgroundColor: 'background.paper',
            color: 'text.primary'
          }}>
            <Tabs value={activeTab} onChange={handleTabChange}>
              <Tab label={t('profile.tabs.about')} />
              <Tab label={t('profile.tabs.skillsInterests')} />
              {isOwnProfile && <Tab label={t('profile.tabs.pensation')} />}
              <Tab label={t('profile.tabs.activity')} />
            </Tabs>

            {activeTab === 0 && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="h6" gutterBottom>{t('profile.bio')}</Typography>
                <Typography variant="body1" paragraph>
                  {profile?.bio || t('profile.noBioAdded')}
                </Typography>

                <Divider sx={{ my: 3 }} />

                <Typography variant="h6" gutterBottom>{t('profile.socialLinks')}</Typography>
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
                <Typography variant="h6" gutterBottom>{t('profile.skills')}</Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
                  {skillChips}
                </Box>
                {isOwnProfile && (
                  <Box sx={{ display: 'flex', gap: 1, mb: 4 }}>
                    <TextField
                      size="small"
                      placeholder={t('profile.addSkillPlaceholder')}
                      value={skillInput}
                      onChange={handleSkillInputChange}
                      onKeyPress={handleSkillKeyPress}
                    />
                    <Button variant="contained" size="small" onClick={handleAddSkill}>
                      {t('common.add')}
                    </Button>
                  </Box>
                )}

                <Typography variant="h6" gutterBottom>{t('profile.interests')}</Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
                  {interestChips}
                </Box>
                {isOwnProfile && (
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <TextField
                      size="small"
                      placeholder={t('profile.addInterestPlaceholder')}
                      value={interestInput}
                      onChange={handleInterestInputChange}
                      onKeyPress={handleInterestKeyPress}
                    />
                    <Button variant="contained" size="small" onClick={handleAddInterest}>
                      {t('common.add')}
                    </Button>
                  </Box>
                )}
              </Box>
            )}

            {activeTab === 2 && isOwnProfile && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="h6" gutterBottom>{t('profile.pensationDevice')}</Typography>
                {profile?.pensationId ? (
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Typography variant="body1">{t('profile.deviceId')}: {profile.pensationId}</Typography>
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

        {/* Edit Profile Dialog */}
        <EditProfileDialog
          open={editMode}
          onClose={handleEditClose}
          profile={profile}
          onUpdate={handleUpdateProfile}
        />
        </Grid>
      </Container>
      </Box>
    </DeviceTemplateDisplay>
  );
};

export default ProfilePage;