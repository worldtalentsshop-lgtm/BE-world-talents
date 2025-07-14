import React, { useState, useCallback, useMemo } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Tabs,
  Tab,
  TextField,
  Button,
  Switch,
  FormControlLabel,
  Grid,
  Divider,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
  FormControl,
  FormLabel,
  RadioGroup,
  Radio
} from '@mui/material';
import {
  AccountCircle,
  Security,
  Notifications,
  Palette,
  Delete,
  Save,
  Language
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import authService from '../services/authService';
import userService from '../services/userService';
import { logout } from '../store/slices/authSlice';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import LanguageSelector from '../components/common/LanguageSelector';
import useLanguage from '../hooks/useLanguage';

const SettingsPage = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { currentLanguage, changeLanguage } = useLanguage();
  const [activeTab, setActiveTab] = useState(0);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phoneNumber: user?.phoneNumber || ''
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    pushNotifications: true,
    newConnections: true,
    events: true,
    messages: true,
    pensationInteractions: true
  });

  // Optimizar handlers del formulario principal con useCallback
  const handleFormDataChange = useCallback((field) => (e) => {
    setFormData(prev => ({ ...prev, [field]: e.target.value }));
  }, []);

  // Optimizar handlers de password con useCallback - versión específica para cada campo
  const handleCurrentPasswordChange = useCallback((e) => {
    setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }));
  }, []);

  const handleNewPasswordChange = useCallback((e) => {
    setPasswordData(prev => ({ ...prev, newPassword: e.target.value }));
  }, []);

  const handleConfirmPasswordChange = useCallback((e) => {
    setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }));
  }, []);

  // Optimizar handlers de notificaciones con useCallback
  const handleNotificationChange = useCallback((field) => (e) => {
    setNotificationSettings(prev => ({ ...prev, [field]: e.target.checked }));
  }, []);

  // Handler para cambio de idioma
  const handleLanguageChange = useCallback((event) => {
    changeLanguage(event.target.value);
    toast.success(t('settings.settings_saved'));
  }, [changeLanguage, t]);

  // Optimizar función de actualización de perfil
  const handleUpdateProfile = useCallback(async () => {
    try {
      await userService.updateUser(user.id, formData);
      toast.success(t('profile.profile_updated'));
    } catch (error) {
      toast.error(t('common.error'));
    }
  }, [user.id, formData, t]);

  // Optimizar función de cambio de contraseña
  const handleChangePassword = useCallback(async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error(t('auth.register.passwordMismatch'));
      return;
    }

    try {
      await authService.changePassword(
        passwordData.currentPassword,
        passwordData.newPassword
      );
      toast.success(t('settings.password_updated'));
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error) {
      toast.error(t('common.error'));
    }
  }, [passwordData, t]);

  // Optimizar función de eliminación de cuenta
  const handleDeleteAccount = useCallback(async () => {
    try {
      await userService.deleteUser(user.id);
      dispatch(logout());
      navigate('/');
      toast.success(t('settings.delete_account'));
    } catch (error) {
      toast.error(t('common.error'));
    }
  }, [user.id, dispatch, navigate, t]);

  // Optimizar handlers de dialog y tabs
  const handleTabChange = useCallback((e, v) => {
    setActiveTab(v);
  }, []);

  const handleShowDeleteDialog = useCallback(() => {
    setShowDeleteDialog(true);
  }, []);

  const handleCloseDeleteDialog = useCallback(() => {
    setShowDeleteDialog(false);
  }, []);

  // Memoizar el componente TabPanel para evitar re-renders
  const TabPanel = useMemo(() => {
    return ({ children, value, index }) => {
      return (
        <Box hidden={value !== index} sx={{ pt: 3 }}>
          {value === index && children}
        </Box>
      );
    };
  }, []);

  // Verificar si el botón de cambio de contraseña debe estar habilitado
  const isPasswordChangeDisabled = useMemo(() => {
    return !passwordData.currentPassword || !passwordData.newPassword;
  }, [passwordData.currentPassword, passwordData.newPassword]);

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom>
        {t('settings.title')}
      </Typography>

      <Paper sx={{ mt: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange}>
          <Tab label={t('settings.general')} icon={<AccountCircle />} iconPosition="start" />
          <Tab label={t('settings.account')} icon={<Security />} iconPosition="start" />
          <Tab label={t('settings.notifications')} icon={<Notifications />} iconPosition="start" />
          <Tab label={t('settings.privacy')} icon={<Palette />} iconPosition="start" />
        </Tabs>

        <Box sx={{ p: 3 }}>
          <TabPanel value={activeTab} index={0}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  {t('profile.basic_info')}
                </Typography>
                <Divider sx={{ mb: 3 }} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label={t('profile.first_name')}
                  value={formData.firstName}
                  onChange={handleFormDataChange('firstName')}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label={t('profile.last_name')}
                  value={formData.lastName}
                  onChange={handleFormDataChange('lastName')}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label={t('profile.email')}
                  type="email"
                  value={formData.email}
                  onChange={handleFormDataChange('email')}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label={t('profile.phone')}
                  value={formData.phoneNumber}
                  onChange={handleFormDataChange('phoneNumber')}
                  inputProps={{
                    autoComplete: 'tel'
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <Button
                  variant="contained"
                  startIcon={<Save />}
                  onClick={handleUpdateProfile}
                >
                  {t('common.save')}
                </Button>
              </Grid>

              {/* Sección de idioma */}
              <Grid item xs={12} sx={{ mt: 4 }}>
                <Typography variant="h6" gutterBottom>
                  {t('settings.language')}
                </Typography>
                <Divider sx={{ mb: 3 }} />
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Language color="primary" />
                  <Typography variant="body1">
                    {t('settings.language')}
                  </Typography>
                  <LanguageSelector variant="button" size="medium" />
                </Box>
                <FormControl component="fieldset">
                  <FormLabel component="legend">{t('settings.language')}</FormLabel>
                  <RadioGroup
                    value={currentLanguage}
                    onChange={handleLanguageChange}
                    row
                  >
                    <FormControlLabel 
                      value="es" 
                      control={<Radio />} 
                      label={`🇪🇸 ${t('settings.spanish')}`} 
                    />
                    <FormControlLabel 
                      value="en" 
                      control={<Radio />} 
                      label={`🇺🇸 ${t('settings.english')}`} 
                    />
                  </RadioGroup>
                </FormControl>
              </Grid>
            </Grid>
          </TabPanel>

          <TabPanel value={activeTab} index={1}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  {t('settings.change_password')}
                </Typography>
                <Divider sx={{ mb: 3 }} />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  type="password"
                  label={t('settings.current_password')}
                  value={passwordData.currentPassword}
                  onChange={handleCurrentPasswordChange}
                  autoComplete="current-password"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  type="password"
                  label={t('settings.new_password')}
                  value={passwordData.newPassword}
                  onChange={handleNewPasswordChange}
                  autoComplete="new-password"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  type="password"
                  label={t('settings.confirm_new_password')}
                  value={passwordData.confirmPassword}
                  onChange={handleConfirmPasswordChange}
                  autoComplete="new-password"
                />
              </Grid>
              <Grid item xs={12}>
                <Button
                  variant="contained"
                  onClick={handleChangePassword}
                  disabled={isPasswordChangeDisabled}
                >
                  {t('settings.update_password')}
                </Button>
              </Grid>
            </Grid>
          </TabPanel>

          <TabPanel value={activeTab} index={2}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  {t('settings.notifications')}
                </Typography>
                <Divider sx={{ mb: 3 }} />
              </Grid>
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={notificationSettings.emailNotifications}
                      onChange={handleNotificationChange('emailNotifications')}
                    />
                  }
                  label={t('settings.email_notifications')}
                />
              </Grid>
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={notificationSettings.pushNotifications}
                      onChange={handleNotificationChange('pushNotifications')}
                    />
                  }
                  label={t('settings.push_notifications')}
                />
              </Grid>
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={notificationSettings.newConnections}
                      onChange={handleNotificationChange('newConnections')}
                    />
                  }
                  label={t('notifications.new_connection')}
                />
              </Grid>
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={notificationSettings.events}
                      onChange={handleNotificationChange('events')}
                    />
                  }
                  label={t('notifications.event_invitation')}
                />
              </Grid>
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={notificationSettings.pensationInteractions}
                      onChange={handleNotificationChange('pensationInteractions')}
                    />
                  }
                  label={t('notifications.device_activity')}
                />
              </Grid>
              <Grid item xs={12}>
                <Button variant="contained" startIcon={<Save />}>
                  {t('common.save')}
                </Button>
              </Grid>
            </Grid>
          </TabPanel>

          <TabPanel value={activeTab} index={3}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  {t('settings.privacy')}
                </Typography>
                <Divider sx={{ mb: 3 }} />
              </Grid>
              <Grid item xs={12}>
                <FormControlLabel
                  control={<Switch defaultChecked />}
                  label={t('profile.basic_info')}
                />
              </Grid>
              <Grid item xs={12}>
                <FormControlLabel
                  control={<Switch defaultChecked />}
                  label={t('privacy.make_profile_public')}
                />
              </Grid>
              
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom sx={{ mt: 4 }}>
                  {t('settings.delete_account')}
                </Typography>
                <Divider sx={{ mb: 3 }} />
                <Alert severity="warning" sx={{ mb: 2 }}>
                  {t('settings.delete_account_warning')}
                </Alert>
                <Button
                  variant="outlined"
                  color="error"
                  startIcon={<Delete />}
                  onClick={handleShowDeleteDialog}
                >
                  {t('settings.delete_account')}
                </Button>
              </Grid>
            </Grid>
          </TabPanel>
        </Box>
      </Paper>

      {/* Delete Account Dialog */}
      <Dialog
        open={showDeleteDialog}
        onClose={handleCloseDeleteDialog}
      >
        <DialogTitle>{t('settings.delete_account')}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {t('settings.delete_account_warning')}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDeleteDialog}>{t('common.cancel')}</Button>
          <Button onClick={handleDeleteAccount} color="error" variant="contained">
            {t('settings.delete_account')}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default SettingsPage;