import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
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
import NfcTransitionHeader from '../components/nfc/NfcTransitionHeader';
import BackToNfcButton from '../components/nfc/BackToNfcButton';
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
  const [searchParams] = useSearchParams();
  const { user: currentUser } = useSelector((state) => state.auth);

  // Obtener parámetros NFC de la URL
  const pensationId = searchParams.get('pensationId');
  const fromNfc = searchParams.get('from') === 'nfc';

  // Helper function to format URLs
  const formatUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    return `https://${url}`;
  };

  // Helper function to display URL without protocol
  const displayUrl = (url) => {
    if (!url) return null;
    return url.replace(/^https?:\/\//, '');
  };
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
        variant="outlined"
        onDelete={isOwnProfile ? () => handleRemoveSkill(skill) : null}
        sx={{
          borderRadius: 2,
          borderColor: (theme) => theme.palette.mode === 'dark' 
            ? 'rgba(255,255,255,0.5)' 
            : 'rgba(0,0,0,0.5)',
          color: 'text.primary',
          backgroundColor: (theme) => theme.palette.mode === 'dark'
            ? 'rgba(255,255,255,0.05)'
            : 'rgba(0,0,0,0.05)',
          '&:hover': {
            backgroundColor: (theme) => theme.palette.mode === 'dark'
              ? 'rgba(255,255,255,0.1)'
              : 'rgba(0,0,0,0.1)',
            borderColor: (theme) => theme.palette.mode === 'dark'
              ? 'rgba(255,255,255,0.7)'
              : 'rgba(0,0,0,0.7)',
          },
          '& .MuiChip-deleteIcon': {
            color: 'text.secondary',
            '&:hover': {
              color: 'text.primary'
            }
          },
          transition: 'all 0.2s ease'
        }}
      />
    ));
  }, [profile?.skills, isOwnProfile, handleRemoveSkill]);

  const interestChips = useMemo(() => {
    if (!profile?.interests) return [];
    
    return profile.interests.map((interest, index) => (
      <Chip
        key={`interest-${index}-${interest}`}
        label={interest}
        variant="outlined"
        onDelete={isOwnProfile ? () => handleRemoveInterest(interest) : null}
        sx={{
          borderRadius: 2,
          borderColor: (theme) => theme.palette.mode === 'dark' 
            ? 'rgba(255,255,255,0.5)' 
            : 'rgba(0,0,0,0.5)',
          color: 'text.primary',
          backgroundColor: (theme) => theme.palette.mode === 'dark'
            ? 'rgba(255,255,255,0.05)'
            : 'rgba(0,0,0,0.05)',
          '&:hover': {
            backgroundColor: (theme) => theme.palette.mode === 'dark'
              ? 'rgba(255,255,255,0.1)'
              : 'rgba(0,0,0,0.1)',
            borderColor: (theme) => theme.palette.mode === 'dark'
              ? 'rgba(255,255,255,0.7)'
              : 'rgba(0,0,0,0.7)',
          },
          '& .MuiChip-deleteIcon': {
            color: 'text.secondary',
            '&:hover': {
              color: 'text.primary'
            }
          },
          transition: 'all 0.2s ease'
        }}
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
        
        {/* Header especial cuando viene desde NFC */}
        <NfcTransitionHeader 
          userProfile={profile} 
          pensationId={pensationId}
        />
        
        {/* Botón para volver a vista NFC */}
        <BackToNfcButton 
          pensationId={pensationId}
        />
        
        <Grid container spacing={3}>
          {/* Professional Virtual Business Card */}
          <Grid item xs={12}>
            <Paper 
              sx={{ 
                backgroundColor: 'background.paper',
                borderRadius: 2,
                overflow: 'hidden',
                boxShadow: (theme) => theme.palette.mode === 'dark'
                  ? '0 2px 12px rgba(0,0,0,0.05)'
                  : '0 2px 12px rgba(0,0,0,0.04)',
                border: '1px solid',
                borderColor: 'divider'
              }}
            >
              {/* Header Section - Centered Layout */}
              <Box sx={{ 
                p: { xs: 4, md: 5 },
                textAlign: 'center'
              }}>
                {/* Avatar Section */}
                <Box sx={{ 
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  mb: 4
                }}>
                  <Box sx={{ position: 'relative', mb: 2 }}>
                    <ProfilePictureUpload
                      userId={currentUser?.id}
                      currentPicture={profile?.profilePicture}
                      userInitials={`${profile?.user?.firstName?.[0] || ''}${profile?.user?.lastName?.[0] || ''}`}
                      onPictureUpdate={handlePictureUpdate}
                      size={180}
                      editable={isOwnProfile}
                    />
                  </Box>
                </Box>

                {/* Main Info Section */}
                <Box sx={{ mb: 4 }}>
                  {/* Name */}
                  <Typography 
                    variant="h3" 
                    sx={{
                      fontWeight: 600,
                      color: 'text.primary',
                      mb: 1,
                      fontSize: { xs: '2rem', md: '2.5rem' }
                    }}
                  >
                    {profile?.user?.firstName} {profile?.user?.lastName}
                  </Typography>
                  
                  {/* Title */}
                  <Typography 
                    variant="h5" 
                    sx={{
                      color: 'primary.main',
                      fontWeight: 500,
                      mb: 1,
                      fontSize: { xs: '1.2rem', md: '1.4rem' }
                    }}
                  >
                    {profile?.title || t('profile.noTitleSet')}
                  </Typography>
                  
                  {/* Company */}
                  <Typography 
                    variant="h6" 
                    sx={{
                      color: 'text.secondary',
                      fontWeight: 400,
                      mb: 3,
                      fontSize: { xs: '1rem', md: '1.1rem' }
                    }}
                  >
                    {profile?.company || t('profile.noCompanySet')}
                  </Typography>

                  {/* Bio Preview */}
                  {profile?.bio && (
                    <Typography 
                      variant="body1" 
                      sx={{
                        color: 'text.secondary',
                        fontStyle: 'italic',
                        maxWidth: '600px',
                        mx: 'auto',
                        lineHeight: 1.6,
                        fontSize: '1rem'
                      }}
                    >
                      "{profile.bio.length > 150 ? profile.bio.substring(0, 150) + '...' : profile.bio}"
                    </Typography>
                  )}
                </Box>

                {/* Edit Button */}
                {isOwnProfile && (
                  <Button
                    variant="contained"
                    startIcon={<Edit />}
                    onClick={handleEditClick}
                    sx={{
                      borderRadius: 2,
                      px: 4,
                      py: 1.5,
                      backgroundColor: 'primary.main',
                      '&:hover': {
                        backgroundColor: 'primary.dark'
                      },
                      transition: 'background-color 0.2s ease'
                    }}
                  >
                    {t('profile.editProfile')}
                  </Button>
                )}
              </Box>

              {/* Contact Info Cards */}
              <Box sx={{ 
                px: { xs: 3, md: 4 },
                pb: 4
              }}>
                <Grid container spacing={2}>
                  {/* Location Card */}
                  <Grid item xs={12} sm={6} md={3}>
                    <Paper sx={{
                      p: 2.5,
                      borderRadius: 2,
                      backgroundColor: 'background.default',
                      border: '1px solid',
                      borderColor: 'divider',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        backgroundColor: (theme) => theme.palette.mode === 'dark' 
                          ? 'rgba(255,255,255,0.02)' 
                          : 'rgba(0,0,0,0.02)',
                        borderColor: 'rgba(255,255,255,0.3)'
                      }
                    }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <LocationOn sx={{ 
                          fontSize: 18, 
                          color: 'text.secondary',
                          mr: 1.5
                        }} />
                        <Typography variant="caption" color="text.secondary" fontWeight="600">
                          {t('profile.location')}
                        </Typography>
                      </Box>
                      <Typography variant="body2" color="text.primary" fontWeight="500">
                        {profile?.location || t('profile.noLocationSet')}
                      </Typography>
                    </Paper>
                  </Grid>

                  {/* Email Card */}
                  <Grid item xs={12} sm={6} md={3}>
                    <Paper sx={{
                      p: 2.5,
                      borderRadius: 2,
                      backgroundColor: 'background.default',
                      border: '1px solid',
                      borderColor: 'divider',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        backgroundColor: (theme) => theme.palette.mode === 'dark' 
                          ? 'rgba(255,255,255,0.02)' 
                          : 'rgba(0,0,0,0.02)',
                        borderColor: 'rgba(255,255,255,0.3)'
                      }
                    }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <Email sx={{ 
                          fontSize: 18, 
                          color: 'text.secondary',
                          mr: 1.5
                        }} />
                        <Typography variant="caption" color="text.secondary" fontWeight="600">
                          {t('profile.email')}
                        </Typography>
                      </Box>
                      <Typography 
                        component="a"
                        href={`mailto:${profile?.user?.email}`}
                        variant="body2" 
                        sx={{
                          color: 'secondary.main',
                          fontWeight: 500,
                          textDecoration: 'none',
                          wordBreak: 'break-word',
                          '&:hover': {
                            textDecoration: 'underline',
                            color: 'secondary.dark'
                          },
                          transition: 'color 0.2s ease'
                        }}
                      >
                        {profile?.user?.email}
                      </Typography>
                    </Paper>
                  </Grid>

                  {/* Phone Card */}
                  <Grid item xs={12} sm={6} md={3}>
                    <Paper sx={{
                      p: 2.5,
                      borderRadius: 2,
                      backgroundColor: 'background.default',
                      border: '1px solid',
                      borderColor: 'divider',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        backgroundColor: (theme) => theme.palette.mode === 'dark' 
                          ? 'rgba(255,255,255,0.02)' 
                          : 'rgba(0,0,0,0.02)',
                        borderColor: 'rgba(255,255,255,0.3)'
                      }
                    }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <Phone sx={{ 
                          fontSize: 18, 
                          color: 'text.secondary',
                          mr: 1.5
                        }} />
                        <Typography variant="caption" color="text.secondary" fontWeight="600">
                          {t('profile.phone')}
                        </Typography>
                      </Box>
                      {profile?.user?.phoneNumber ? (
                        <Typography 
                          component="a"
                          href={`tel:${profile.user.phoneNumber}`}
                          variant="body2" 
                          sx={{
                            color: 'success.main',
                            fontWeight: 500,
                            textDecoration: 'none',
                            '&:hover': {
                              textDecoration: 'underline',
                              color: 'success.dark'
                            },
                            transition: 'color 0.2s ease'
                          }}
                        >
                          {profile.user.phoneNumber}
                        </Typography>
                      ) : (
                        <Typography variant="body2" color="text.secondary" fontWeight="500">
                          {t('profile.noPhoneSet')}
                        </Typography>
                      )}
                    </Paper>
                  </Grid>

                  {/* Website Card */}
                  <Grid item xs={12} sm={6} md={3}>
                    <Paper sx={{
                      p: 2.5,
                      borderRadius: 2,
                      backgroundColor: 'background.default',
                      border: '1px solid',
                      borderColor: 'divider',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        backgroundColor: (theme) => theme.palette.mode === 'dark' 
                          ? 'rgba(255,255,255,0.02)' 
                          : 'rgba(0,0,0,0.02)',
                        borderColor: 'rgba(255,255,255,0.3)'
                      }
                    }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <LinkIcon sx={{ 
                          fontSize: 18, 
                          color: 'text.secondary',
                          mr: 1.5
                        }} />
                        <Typography variant="caption" color="text.secondary" fontWeight="600">
                          {t('profile.website')}
                        </Typography>
                      </Box>
                      {profile?.website ? (
                        <Typography 
                          component="a"
                          href={formatUrl(profile.website)}
                          target="_blank"
                          rel="noopener noreferrer"
                          variant="body2" 
                          sx={{
                            color: 'info.main',
                            fontWeight: 500,
                            textDecoration: 'none',
                            wordBreak: 'break-word',
                            '&:hover': {
                              textDecoration: 'underline',
                              color: 'info.dark'
                            },
                            transition: 'color 0.2s ease'
                          }}
                        >
                          {displayUrl(profile.website)}
                        </Typography>
                      ) : (
                        <Typography variant="body2" color="text.secondary" fontWeight="500">
                          {t('profile.noWebsiteSet')}
                        </Typography>
                      )}
                    </Paper>
                  </Grid>
                </Grid>

                {/* Social Links Section */}
                {(profile?.linkedin || profile?.twitter || profile?.instagram) && (
                  <Box sx={{ mt: 3 }}>
                    <Typography variant="h6" sx={{ mb: 2, color: 'text.primary', fontWeight: 600 }}>
                      {t('profile.socialLinks')}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                      {profile?.linkedin && (
                        <Button
                          variant="outlined"
                          startIcon={<LinkedIn />}
                          href={formatUrl(profile.linkedin)}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-preserve-styles="true"
                          sx={{
                            borderRadius: 2,
                            borderColor: (theme) => theme.palette.mode === 'dark' 
                              ? 'rgba(255,255,255,0.5)' 
                              : 'rgba(0,0,0,0.5)',
                            color: 'text.primary',
                            backgroundColor: (theme) => theme.palette.mode === 'dark'
                              ? 'rgba(255,255,255,0.05)'
                              : 'rgba(0,0,0,0.05)',
                            px: 3,
                            py: 1,
                            '&:hover': {
                              backgroundColor: (theme) => theme.palette.mode === 'dark'
                                ? 'rgba(255,255,255,0.1)'
                                : 'rgba(0,0,0,0.1)',
                              borderColor: (theme) => theme.palette.mode === 'dark'
                                ? 'rgba(255,255,255,0.5)'
                                : 'rgba(0,0,0,0.5)',
                              color: 'text.primary'
                            },
                            transition: 'all 0.2s ease'
                          }}
                        >
                          LinkedIn
                        </Button>
                      )}
                      {profile?.twitter && (
                        <Button
                          variant="outlined"
                          startIcon={<Twitter />}
                          href={formatUrl(profile.twitter)}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-preserve-styles="true"
                          sx={{
                            borderRadius: 2,
                            borderColor: (theme) => theme.palette.mode === 'dark' 
                              ? 'rgba(255,255,255,0.5)' 
                              : 'rgba(0,0,0,0.5)',
                            color: 'text.primary',
                            backgroundColor: (theme) => theme.palette.mode === 'dark'
                              ? 'rgba(255,255,255,0.05)'
                              : 'rgba(0,0,0,0.05)',
                            px: 3,
                            py: 1,
                            '&:hover': {
                              backgroundColor: (theme) => theme.palette.mode === 'dark'
                                ? 'rgba(255,255,255,0.1)'
                                : 'rgba(0,0,0,0.1)',
                              borderColor: (theme) => theme.palette.mode === 'dark'
                                ? 'rgba(255,255,255,0.5)'
                                : 'rgba(0,0,0,0.5)',
                              color: 'text.primary'
                            },
                            transition: 'all 0.2s ease'
                          }}
                        >
                          Twitter
                        </Button>
                      )}
                      {profile?.instagram && (
                        <Button
                          variant="outlined"
                          startIcon={<Instagram />}
                          href={formatUrl(profile.instagram)}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-preserve-styles="true"
                          sx={{
                            borderRadius: 2,
                            borderColor: (theme) => theme.palette.mode === 'dark' 
                              ? 'rgba(255,255,255,0.5)'
                              : 'rgba(0,0,0,0.5)',
                            color: 'text.primary',
                            backgroundColor: (theme) => theme.palette.mode === 'dark'
                              ? 'rgba(255,255,255,0.05)'
                              : 'rgba(0,0,0,0.05)',
                            px: 3,
                            py: 1,
                            '&:hover': {
                              borderColor: (theme) => theme.palette.mode === 'dark'
                                ? 'rgba(255,255,255,0.5)'
                                : 'rgba(0,0,0,0.5)',
                              backgroundColor: (theme) => theme.palette.mode === 'dark'
                                ? 'rgba(255,255,255,0.1)'
                                : 'rgba(0,0,0,0.1)',
                              color: 'text.primary'
                            },
                            transition: 'all 0.2s ease'
                          }}
                        >
                          Instagram
                        </Button>
                      )}
                    </Box>
                  </Box>
                )}
              </Box>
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
                    <ListItem 
                      component="a"
                      href={formatUrl(profile.linkedin)}
                      target="_blank"
                      rel="noopener noreferrer"
                      sx={{
                        textDecoration: 'none',
                        color: 'inherit',
                        '&:hover': {
                          backgroundColor: 'action.hover'
                        }
                      }}
                    >
                      <ListItemIcon>
                        <LinkedIn sx={{ color: 'text.secondary' }} />
                      </ListItemIcon>
                      <ListItemText 
                        primary="LinkedIn" 
                        secondary={
                          <Typography 
                            variant="body2" 
                            sx={{ 
                              color: 'primary.main',
                              '&:hover': { textDecoration: 'underline' }
                            }}
                          >
                            {displayUrl(profile.linkedin)}
                          </Typography>
                        } 
                      />
                    </ListItem>
                  )}
                  {profile?.twitter && (
                    <ListItem 
                      component="a"
                      href={formatUrl(profile.twitter)}
                      target="_blank"
                      rel="noopener noreferrer"
                      sx={{
                        textDecoration: 'none',
                        color: 'inherit',
                        '&:hover': {
                          backgroundColor: 'action.hover'
                        }
                      }}
                    >
                      <ListItemIcon>
                        <Twitter sx={{ color: 'text.secondary' }} />
                      </ListItemIcon>
                      <ListItemText 
                        primary="Twitter" 
                        secondary={
                          <Typography 
                            variant="body2" 
                            sx={{ 
                              color: 'primary.main',
                              '&:hover': { textDecoration: 'underline' }
                            }}
                          >
                            {displayUrl(profile.twitter)}
                          </Typography>
                        } 
                      />
                    </ListItem>
                  )}
                  {profile?.instagram && (
                    <ListItem 
                      component="a"
                      href={formatUrl(profile.instagram)}
                      target="_blank"
                      rel="noopener noreferrer"
                      sx={{
                        textDecoration: 'none',
                        color: 'inherit',
                        '&:hover': {
                          backgroundColor: 'action.hover'
                        }
                      }}
                    >
                      <ListItemIcon>
                        <Instagram sx={{ color: 'text.secondary' }} />
                      </ListItemIcon>
                      <ListItemText 
                        primary="Instagram" 
                        secondary={
                          <Typography 
                            variant="body2" 
                            sx={{ 
                              color: 'primary.main',
                              '&:hover': { textDecoration: 'underline' }
                            }}
                          >
                            {displayUrl(profile.instagram)}
                          </Typography>
                        } 
                      />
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
                      {t('pensation.device_ready_networking')}
                    </Typography>
                    
                    {/* Mostrar template si está disponible */}
                    {profile.templateInfo && (
                      <Box sx={{ mt: 3, mb: 3 }}>
                        <Alert severity="info" sx={{ mb: 2 }}>
                          <Typography variant="body2">
                            <Devices sx={{ mr: 1, verticalAlign: 'middle' }} />
                            <strong>{t('pensation.device_template_active')}:</strong> {profile.templateInfo.name}
                            {pensationId && (
                              <Typography component="span" variant="caption" sx={{ ml: 1, opacity: 0.7 }}>
                                (Device: {pensationId})
                              </Typography>
                            )}
                          </Typography>
                        </Alert>
                        
                        {/* 🔧 FIX: Usar deviceId específico cuando viene desde NFC */}
                        <DeviceTemplateDisplay 
                          {...(pensationId ? {
                            // Cuando viene desde NFC específico, usar el deviceId para buscar SU template
                            deviceId: pensationId,
                            userProfile: profile
                          } : {
                            // Fallback: usar el template genérico del perfil
                            template: profile.templateInfo,
                            userProfile: profile
                          })}
                        />
                      </Box>
                    )}
                    
                    <Button 
                      variant="outlined" 
                      component={Link} 
                      to="/pensation"
                    >
                      {t('pensation.manage_device')}
                    </Button>
                  </Box>
                ) : (
                  <Box>
                    <Typography variant="body2" color="text.secondary" paragraph>
                      {t('pensation.no_device_linked')}
                    </Typography>
                    <Button 
                      variant="contained" 
                      component={Link} 
                      to="/pensation"
                    >
                      {t('pensation.link_device')}
                    </Button>
                  </Box>
                )}
              </Box>
            )}

            {activeTab === (isOwnProfile ? 3 : 2) && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="body1" color="text.secondary">
                  {t('profile.activity_coming_soon')}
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