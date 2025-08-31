import React from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import {
  Box,
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Divider,
  Alert,
  InputAdornment,
  IconButton
} from '@mui/material';
import { Visibility, VisibilityOff, Email, Lock, Nfc } from '@mui/icons-material';
import { login, clearError } from '../store/slices/authSlice';
import pensationService from '../services/pensationService';
import toast from 'react-hot-toast';
import { getErrorMessage } from '../utils/errorUtils';
import SocialLogin from '../components/auth/SocialLogin';
import WorldTalentsLogo from '../components/common/WorldTalentsLogo';

const LoginPage = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isLoading, error } = useSelector((state) => state.auth);
  const [showPassword, setShowPassword] = React.useState(false);

  const fromPensation = searchParams.get('from') === 'pensation';

  // Schema de validación dinámico con traducciones
  const validationSchema = Yup.object({
    email: Yup.string()
      .email(t('auth.validation.emailInvalid'))
      .required(t('auth.validation.required')),
    password: Yup.string()
      .min(6, t('auth.validation.passwordMin'))
      .required(t('auth.validation.required')),
  });

  React.useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const handleSubmit = async (values) => {
    const result = await dispatch(login(values));
    if (login.fulfilled.match(result)) {
      const user = result.payload.user;
      
      // Check if there's a pending Pensation device to link
      const pendingPensationId = localStorage.getItem('pendingPensationId');
      const pendingPensationType = localStorage.getItem('pendingPensationType');
      
      if (pendingPensationId && pendingPensationType) {
        try {
          const linkResponse = await pensationService.linkPensation(pendingPensationId, pendingPensationType);
          localStorage.removeItem('pendingPensationId');
          localStorage.removeItem('pendingPensationType');
          toast.success(t('pensation.setup_success'));
          
          // 🎯 MEJORA: Redirigir al perfil público NFC después de vincular el dispositivo
          navigate(`/nfc/${pendingPensationId}`);
          return;
        } catch (error) {
          console.error('Error linking Pensation after login:', error);
          toast.error(t('pensation.setup_error'));
          
          // NO limpiar localStorage en caso de error para permitir reintento
          // Redirigir SIEMPRE al perfil público NFC, incluso en caso de error
          navigate(`/nfc/${pendingPensationId}`);
          return;
        }
      } else {
        navigate('/dashboard');
      }
    }
  };

  return (
    <Container component="main" maxWidth="xs">
      <Box
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Paper
          elevation={3}
          sx={{
            padding: 4,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            width: '100%',
          }}
        >
          {/* Logo Section */}
          <Box sx={{ mb: 2 }}>
            <WorldTalentsLogo 
              size="medium"
              showGlow={true}
            />
          </Box>
          
          <Typography component="h1" variant="h4" sx={{ mb: 3, fontWeight: 700 }}>
            {t('auth.login.title')}
          </Typography>
          
          {fromPensation && (
            <Alert 
              severity="info" 
              icon={<Nfc />}
              sx={{ width: '100%', mb: 2 }}
            >
              <Typography variant="body2">
                <strong>{t('pensation.device_setup')}</strong><br />
                {t('auth.login.subtitle')}: {localStorage.getItem('pendingPensationId')}
              </Typography>
            </Alert>
          )}
          
          {error && (
            <Alert severity="error" sx={{ width: '100%', mb: 2 }}>
              {getErrorMessage(error)}
            </Alert>
          )}

          <Formik
            initialValues={{ email: '', password: '' }}
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
          >
            {({ values, errors, touched, handleChange, handleBlur }) => (
              <Form style={{ width: '100%' }}>
                <TextField
                  fullWidth
                  name="email"
                  label={t('auth.login.email')}
                  type="email"
                  value={values.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.email && !!errors.email}
                  helperText={touched.email && errors.email}
                  margin="normal"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Email />
                      </InputAdornment>
                    ),
                  }}
                />
                <TextField
                  fullWidth
                  name="password"
                  label={t('auth.login.password')}
                  type={showPassword ? 'text' : 'password'}
                  value={values.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.password && !!errors.password}
                  helperText={touched.password && errors.password}
                  margin="normal"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Lock />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  disabled={isLoading}
                  sx={{ mt: 3, mb: 2, py: 1.5 }}
                >
                  {isLoading ? t('common.loading') : t('auth.login.signIn')}
                </Button>
                <Box sx={{ textAlign: 'center', mb: 2 }}>
                  <Link to="/forgot-password" style={{ textDecoration: 'none' }}>
                    <Typography variant="body2" color="primary">
                      {t('auth.login.forgotPassword')}
                    </Typography>
                  </Link>
                </Box>
                
                {/* Social Login Integration */}
                <SocialLogin mode="login" />
                
                <Divider sx={{ my: 2 }} />
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="body2">
                    {t('auth.login.noAccount')}{' '}
                    <Link to="/register" style={{ textDecoration: 'none' }}>
                      <Typography component="span" variant="body2" color="primary">
                        {t('auth.login.createAccount')}
                      </Typography>
                    </Link>
                  </Typography>
                </Box>
              </Form>
            )}
          </Formik>
        </Paper>
      </Box>
    </Container>
  );
};

export default LoginPage;