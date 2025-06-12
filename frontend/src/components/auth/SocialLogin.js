import React, { useState } from 'react';
import { 
  Box, 
  Button, 
  Divider, 
  Typography, 
  CircularProgress 
} from '@mui/material';
import { 
  Google as GoogleIcon, 
  Facebook as FacebookIcon,
  Instagram as InstagramIcon 
} from '@mui/icons-material';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { login } from '../../store/slices/authSlice';
import api from '../../services/api';
import toast from 'react-hot-toast';

const SocialLogin = ({ mode = 'login' }) => { // mode: 'login' or 'register'
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [loading, setLoading] = useState({
    google: false,
    facebook: false,
    instagram: false
  });

  // 🌟 Google OAuth Login
  const handleGoogleLogin = async () => {
    setLoading(prev => ({ ...prev, google: true }));
    
    try {
      // Open Google OAuth popup
      const googleAuthUrl = `${process.env.REACT_APP_API_BASE_URL || 'http://localhost:3001'}/api/auth/google`;
      const popup = window.open(
        googleAuthUrl,
        'google-login',
        'width=500,height=600,scrollbars=yes,resizable=yes'
      );

      // Listen for message from popup
      const messageListener = (event) => {
        if (event.origin !== (process.env.REACT_APP_API_BASE_URL || 'http://localhost:3001')) {
          return;
        }

        if (event.data.type === 'GOOGLE_AUTH_SUCCESS') {
          popup.close();
          window.removeEventListener('message', messageListener);
          
          // Dispatch login with received token and user data
          dispatch(login.fulfilled({
            data: {
              token: event.data.token,
              user: event.data.user
            }
          }));
          
          toast.success(`Welcome ${event.data.user.firstName}! 🎉`);
          navigate('/dashboard');
        } else if (event.data.type === 'GOOGLE_AUTH_ERROR') {
          popup.close();
          window.removeEventListener('message', messageListener);
          toast.error(event.data.error || 'Google login failed');
        }
      };

      window.addEventListener('message', messageListener);
      
      // Check if popup was closed manually
      const checkClosed = setInterval(() => {
        if (popup.closed) {
          clearInterval(checkClosed);
          window.removeEventListener('message', messageListener);
          setLoading(prev => ({ ...prev, google: false }));
        }
      }, 1000);

    } catch (error) {
      toast.error('Error connecting to Google');
      console.error('Google login error:', error);
    } finally {
      setTimeout(() => {
        setLoading(prev => ({ ...prev, google: false }));
      }, 1000);
    }
  };

  // 📘 Facebook OAuth Login
  const handleFacebookLogin = async () => {
    setLoading(prev => ({ ...prev, facebook: true }));
    
    try {
      // Initialize Facebook SDK if not already loaded
      if (!window.FB) {
        // Load Facebook SDK
        const script = document.createElement('script');
        script.src = 'https://connect.facebook.net/en_US/sdk.js';
        script.async = true;
        script.defer = true;
        document.body.appendChild(script);
        
        script.onload = () => {
          window.FB.init({
            appId: process.env.REACT_APP_FACEBOOK_APP_ID || '1234567890', // Replace with your app ID
            cookie: true,
            xfbml: true,
            version: 'v18.0'
          });
          performFacebookLogin();
        };
      } else {
        performFacebookLogin();
      }
    } catch (error) {
      toast.error('Error connecting to Facebook');
      console.error('Facebook login error:', error);
      setLoading(prev => ({ ...prev, facebook: false }));
    }
  };

  const performFacebookLogin = () => {
    window.FB.login((response) => {
      if (response.authResponse) {
        // Get user info
        window.FB.api('/me', { fields: 'name,email,first_name,last_name,picture' }, async (userInfo) => {
          try {
            // Send to backend for verification and user creation/login
            const result = await api.post('/auth/facebook', {
              accessToken: response.authResponse.accessToken,
              userInfo: userInfo
            });
            
            if (result.data.success) {
              dispatch(login.fulfilled(result.data));
              toast.success(`Welcome ${userInfo.first_name}! 🎉`);
              navigate('/dashboard');
            }
          } catch (error) {
            toast.error('Facebook login failed');
            console.error('Facebook backend error:', error);
          } finally {
            setLoading(prev => ({ ...prev, facebook: false }));
          }
        });
      } else {
        toast.error('Facebook login cancelled');
        setLoading(prev => ({ ...prev, facebook: false }));
      }
    }, { scope: 'email,public_profile' });
  };

  // 📸 Instagram Login (uses Facebook Login for Business)
  const handleInstagramLogin = async () => {
    setLoading(prev => ({ ...prev, instagram: true }));
    
    try {
      // Instagram Basic Display API requires Facebook Login
      const instagramAuthUrl = `${process.env.REACT_APP_API_BASE_URL || 'http://localhost:3001'}/api/auth/instagram`;
      const popup = window.open(
        instagramAuthUrl,
        'instagram-login',
        'width=500,height=600,scrollbars=yes,resizable=yes'
      );

      // Listen for message from popup
      const messageListener = (event) => {
        if (event.origin !== (process.env.REACT_APP_API_BASE_URL || 'http://localhost:3001')) {
          return;
        }

        if (event.data.type === 'INSTAGRAM_AUTH_SUCCESS') {
          popup.close();
          window.removeEventListener('message', messageListener);
          
          dispatch(login.fulfilled({
            data: {
              token: event.data.token,
              user: event.data.user
            }
          }));
          
          toast.success(`Welcome ${event.data.user.firstName}! 📸`);
          navigate('/dashboard');
        } else if (event.data.type === 'INSTAGRAM_AUTH_ERROR') {
          popup.close();
          window.removeEventListener('message', messageListener);
          toast.error(event.data.error || 'Instagram login failed');
        }
      };

      window.addEventListener('message', messageListener);
      
      // Check if popup was closed manually
      const checkClosed = setInterval(() => {
        if (popup.closed) {
          clearInterval(checkClosed);
          window.removeEventListener('message', messageListener);
          setLoading(prev => ({ ...prev, instagram: false }));
        }
      }, 1000);

    } catch (error) {
      toast.error('Error connecting to Instagram');
      console.error('Instagram login error:', error);
      setLoading(prev => ({ ...prev, instagram: false }));
    }
  };

  return (
    <Box>
      {/* Divider */}
      <Box sx={{ display: 'flex', alignItems: 'center', my: 3 }}>
        <Divider sx={{ flex: 1 }} />
        <Typography 
          variant="body2" 
          sx={{ px: 2, color: 'text.secondary' }}
        >
          Or {mode === 'login' ? 'sign in' : 'sign up'} with
        </Typography>
        <Divider sx={{ flex: 1 }} />
      </Box>

      {/* Social Login Buttons */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {/* Google Login */}
        <Button
          variant="outlined"
          fullWidth
          startIcon={
            loading.google ? 
            <CircularProgress size={20} /> : 
            <GoogleIcon />
          }
          onClick={handleGoogleLogin}
          disabled={loading.google}
          sx={{
            py: 1.5,
            textTransform: 'none',
            color: '#db4437',
            borderColor: '#db4437',
            '&:hover': {
              borderColor: '#c23321',
              backgroundColor: 'rgba(219, 68, 55, 0.04)'
            }
          }}
        >
          {loading.google ? 'Connecting...' : `Continue with Google`}
        </Button>

        {/* Facebook Login */}
        {/*<Button
          variant="outlined"
          fullWidth
          startIcon={
            loading.facebook ? 
            <CircularProgress size={20} /> : 
            <FacebookIcon />
          }
          onClick={handleFacebookLogin}
          disabled={loading.facebook}
          sx={{
            py: 1.5,
            textTransform: 'none',
            color: '#1877f2',
            borderColor: '#1877f2',
            '&:hover': {
              borderColor: '#166fe5',
              backgroundColor: 'rgba(24, 119, 242, 0.04)'
            }
          }}
        >
          {loading.facebook ? 'Connecting...' : `Continue with Facebook`}
        </Button>/*}

        {/* Instagram Login */}
        {/*<Button
          variant="outlined"
          fullWidth
          startIcon={
            loading.instagram ? 
            <CircularProgress size={20} /> : 
            <InstagramIcon />
          }
          onClick={handleInstagramLogin}
          disabled={loading.instagram}
          sx={{
            py: 1.5,
            textTransform: 'none',
            color: '#E4405F',
            borderColor: '#E4405F',
            '&:hover': {
              borderColor: '#d73652',
              backgroundColor: 'rgba(228, 64, 95, 0.04)'
            }
          }}
        >
          {loading.instagram ? 'Connecting...' : `Continue with Instagram`}
        </Button>*/}
      </Box>

      {/* Privacy Notice */}
      <Typography 
        variant="caption" 
        sx={{ 
          display: 'block', 
          textAlign: 'center', 
          mt: 2, 
          color: 'text.secondary' 
        }}
      >
        By continuing, you agree to our Terms of Service and Privacy Policy
      </Typography>
    </Box>
  );
};

export default SocialLogin;
