import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Box, Typography, Button } from '@mui/material';
import { Link } from 'react-router-dom';

// Only import what we absolutely need
import LoadingScreen from './components/common/LoadingScreen';
import { checkAuth, setNotLoading } from './store/slices/authSlice';

// Simplified HomePage
const SimplePage = ({ title, children }) => (
  <Box sx={{ p: 4, textAlign: 'center', minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
    <Typography variant="h3" gutterBottom color="primary">
      {title}
    </Typography>
    {children}
  </Box>
);

const HomePage = () => (
  <SimplePage title="World Talents">
    <Typography variant="body1" sx={{ mb: 3 }}>
      Welcome to World Talents - Networking Platform
    </Typography>
    <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
      <Button component={Link} to="/login" variant="contained">
        Login
      </Button>
      <Button component={Link} to="/register" variant="outlined">
        Register
      </Button>
    </Box>
  </SimplePage>
);

const LoginPage = () => (
  <SimplePage title="Login">
    <Typography variant="body1" sx={{ mb: 3 }}>
      Login page - coming soon
    </Typography>
    <Button component={Link} to="/" variant="outlined">
      Back to Home
    </Button>
  </SimplePage>
);

const RegisterPage = () => (
  <SimplePage title="Register">
    <Typography variant="body1" sx={{ mb: 3 }}>
      Register page - coming soon
    </Typography>
    <Button component={Link} to="/" variant="outlined">
      Back to Home
    </Button>
  </SimplePage>
);

const DashboardPage = () => (
  <SimplePage title="Dashboard">
    <Typography variant="body1" sx={{ mb: 3 }}>
      Dashboard - Welcome back!
    </Typography>
    <Button component={Link} to="/" variant="outlined">
      Back to Home
    </Button>
  </SimplePage>
);

function App() {
  const dispatch = useDispatch();
  const { isLoading, isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      dispatch(checkAuth());
    } else {
      dispatch(setNotLoading());
    }
  }, [dispatch]);

  if (isLoading) {
    return <LoadingScreen message="Initializing World Talents..." />;
  }

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" /> : <LoginPage />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to="/dashboard" /> : <RegisterPage />} />
      <Route path="/dashboard" element={isAuthenticated ? <DashboardPage /> : <Navigate to="/login" />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;
