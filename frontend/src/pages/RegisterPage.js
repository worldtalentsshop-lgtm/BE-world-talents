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
  IconButton,
  Grid
} from '@mui/material';
import { 
  Visibility, 
  VisibilityOff, 
  Email, 
  Lock, 
  Person, 
  Nfc 
} from '@mui/icons-material';
import { register, clearError } from '../store/slices/authSlice';
import pensationService from '../services/pensationService';
import CountryPhoneInput from '../components/common/CountryPhoneInput';
import SocialLogin from '../components/auth/SocialLogin';
import WorldTalentsLogo from '../components/common/WorldTalentsLogo';
import toast from 'react-hot-toast';
import { getErrorMessage } from '../utils/errorUtils';

const RegisterPage = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isLoading, error } = useSelector((state) => state.auth);
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  const [phoneValidation, setPhoneValidation] = React.useState(null);

  const fromPensation = searchParams.get('from') === 'pensation';

  // Schema de validación dinámico con traducciones
  const validationSchema = Yup.object({
    firstName: Yup.string()
      .min(2, t('auth.validation.firstNameMin'))
      .required(t('auth.validation.required')),
    lastName: Yup.string()
      .min(2, t('auth.validation.lastNameMin'))
      .required(t('auth.validation.required')),
    email: Yup.string()
      .email(t('auth.validation.emailInvalid'))
      .required(t('auth.validation.required')),
    phoneNumber: Yup.string()
      .optional(),
    country: Yup.string()
      .when('phoneNumber', {
        is: (phoneNumber) => phoneNumber && phoneNumber.trim() !== '',
        then: (schema) => schema.required(t('auth.validation.countryRequired')),
        otherwise: (schema) => schema.optional()
      }),
    password: Yup.string()
      .min(6, t('auth.validation.passwordMin'))
      .matches(/^(?=.*[A-Za-z])(?=.*\d)/, t('auth.validation.passwordPattern'))
      .required(t('auth.validation.required')),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref('password'), null], t('auth.validation.passwordMatch'))
      .required(t('auth.validation.confirmPasswordRequired')),
  });

  React.useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const handleSubmit = async (values) => {
    const { confirmPassword, ...userData } = values;
    
    // Agregar información del país si hay teléfono
    if (userData.phoneNumber && userData.country) {
      // El nombre del país se obtiene del servicio o se mantiene como está
      userData.countryName = userData.countryName || userData.country;
    }
    
    const result = await dispatch(register(userData));
    
    if (register.fulfilled.match(result)) {
      const user = result.payload.user;
      
      // Check if there's a pending Pensation device to link
      const pendingPensationId = localStorage.getItem('pendingPensationId');
      const pendingPensationType = localStorage.getItem('pendingPensationType');
      
      if (pendingPensationId && pendingPensationType) {
        try {
          const linkResponse = await pensationService.linkPensation(pendingPensationId, pendingPensationType);
          localStorage.removeItem('pendingPensationId');
          localStorage.removeItem('pendingPensationType');
          toast.success(t('auth.register.successWithPensation'));
          
          // 🎯 MEJORA: Redirigir al perfil público NFC después de vincular el dispositivo
          navigate(`/nfc/${pendingPensationId}`);
          return;
        } catch (error) {
          console.error('Error linking Pensation after registration:', error);
          toast.error(t('auth.register.errorLinkingPensation'));
          
          // NO limpiar localStorage en caso de error para permitir reintento
          // Redirigir SIEMPRE al perfil público NFC, incluso en caso de error
          navigate(`/nfc/${pendingPensationId}`);
          return;
        }
      } else {
        toast.success(t('auth.register.success'));
        navigate('/dashboard');
      }
    }
  };

  return (
    <Container component="main" maxWidth="sm">
      <Box
        sx={{
          marginTop: 4,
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
            {t('auth.register.title')}
          </Typography>
          
          {fromPensation && (
            <Alert 
              severity="info" 
              icon={<Nfc />}
              sx={{ width: '100%', mb: 2 }}
            >
              <Typography variant="body2">
                <strong>{t('auth.register.pensationSetup')}</strong><br />
                {t('auth.register.createAccountToLink')}: {localStorage.getItem('pendingPensationId')}
              </Typography>
            </Alert>
          )}
          
          {error && (
            <Alert severity="error" sx={{ width: '100%', mb: 2 }}>
              {getErrorMessage(error)}
            </Alert>
          )}

          <Formik
            initialValues={{
              firstName: '',
              lastName: '',
              email: '',
              phoneNumber: '',
              country: '',
              countryName: '',
              password: '',
              confirmPassword: '',
            }}
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
          >
            {({ values, errors, touched, handleChange, handleBlur, setFieldValue }) => (
              <Form style={{ width: '100%' }}>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      name="firstName"
                      label={t('auth.register.firstName')}
                      value={values.firstName}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.firstName && !!errors.firstName}
                      helperText={touched.firstName && errors.firstName}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Person />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      name="lastName"
                      label={t('auth.register.lastName')}
                      value={values.lastName}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.lastName && !!errors.lastName}
                      helperText={touched.lastName && errors.lastName}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Person />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      name="email"
                      label={t('auth.register.email')}
                      type="email"
                      value={values.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.email && !!errors.email}
                      helperText={touched.email && errors.email}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Email />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <CountryPhoneInput
                      phoneValue={values.phoneNumber}
                      countryValue={values.country}
                      onPhoneChange={(phone) => setFieldValue('phoneNumber', phone)}
                      onCountryChange={(country) => {
                        setFieldValue('country', country);
                        // También guardar el nombre del país si está disponible
                        // Esto se podría mejorar obteniendo el nombre del país del servicio
                      }}
                      onValidationChange={(validation) => {
                        setPhoneValidation(validation);
                      }}
                      error={touched.phoneNumber && !!errors.phoneNumber}
                      helperText={touched.phoneNumber && errors.phoneNumber}
                      label={t('auth.register.phoneOptional')}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      name="password"
                      label={t('auth.register.password')}
                      type={showPassword ? 'text' : 'password'}
                      value={values.password}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.password && !!errors.password}
                      helperText={touched.password && errors.password}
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
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      name="confirmPassword"
                      label={t('auth.register.confirmPassword')}
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={values.confirmPassword}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.confirmPassword && !!errors.confirmPassword}
                      helperText={touched.confirmPassword && errors.confirmPassword}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Lock />
                          </InputAdornment>
                        ),
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                              edge="end"
                            >
                              {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                </Grid>
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  disabled={isLoading}
                  sx={{ mt: 3, mb: 2, py: 1.5 }}
                >
                  {isLoading ? t('auth.register.creating') : t('auth.register.createAccount')}
                </Button>
                
                {/* Social Login Integration */}
                <SocialLogin mode="register" />
                
                <Divider sx={{ my: 2 }} />
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="body2">
                    {t('auth.register.alreadyHaveAccount')}{' '}
                    <Link to="/login" style={{ textDecoration: 'none' }}>
                      <Typography component="span" variant="body2" color="primary">
                        {t('auth.register.signIn')}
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

export default RegisterPage;
