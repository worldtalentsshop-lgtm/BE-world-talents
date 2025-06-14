import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

// Configuración de i18n
import './i18n';

// Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/RealisticDashboard';
import ProfilePage from './pages/ProfilePage';
import EventsPage from './pages/EventsPage';
import EventDetailPage from './pages/EventDetailPage';
import ContactsPage from './pages/ContactsPage';
import NetworkPage from './pages/NetworkPage';
import SettingsPage from './pages/SettingsPage';
import PensationPage from './pages/PensationPageSimple';
import PensationSetupPage from './pages/CleanPensationSetupPage';
import DisabledDevicePage from './pages/DisabledDevicePage';
import DevDebugPage from './pages/DevDebugPage';
import NotificationsPage from './pages/NotificationsPage';
import NfcAdminPanel from './pages/NfcAdminPanel';

// Layouts
import MainLayout from './components/layout/MainLayout';
import AuthLayout from './components/layout/AuthLayout';

// Components
import PrivateRoute from './components/common/PrivateRoute';
import LoadingScreen from './components/common/LoadingScreen';
import RootRedirect from './components/common/RootRedirect';
import { NotificationProvider } from './contexts/NotificationContext';

// Actions
import { checkAuth, setNotLoading } from './store/slices/authSlice';

function App() {
  const dispatch = useDispatch();
  const { isLoading, isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    // Only check auth if there's a token in localStorage
    const token = localStorage.getItem('token');
    if (token) {
      dispatch(checkAuth());
    } else {
      // If no token, set loading to false immediately
      dispatch(setNotLoading());
    }
  }, [dispatch]);

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <NotificationProvider>
      <Routes>
        {/* Smart root route - redirects to dashboard if authenticated, or shows landing if not */}
        <Route path="/" element={<RootRedirect />} />
        
        {/* Public routes */}
        <Route path="/pensation/setup" element={<PensationSetupPage />} />
        <Route path="/pensation/disabled" element={<DisabledDevicePage />} />
        <Route path="/nfc/:id" element={<PensationSetupPage />} />
        <Route path="/debug" element={<DevDebugPage />} />
        
        {/* Auth routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" /> : <LoginPage />} />
          <Route path="/register" element={isAuthenticated ? <Navigate to="/dashboard" /> : <RegisterPage />} />
        </Route>

        {/* Private routes */}
        <Route element={<PrivateRoute><MainLayout /></PrivateRoute>}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/profile/:userId?" element={<ProfilePage />} />
          {/* Temporarily disabled - not fully implemented */}
          {/* <Route path="/events" element={<EventsPage />} /> */}
          {/* <Route path="/events/:eventId" element={<EventDetailPage />} /> */}
          {/* <Route path="/contacts" element={<ContactsPage />} /> */}
          {/* <Route path="/network" element={<NetworkPage />} /> */}
          <Route path="/pensation" element={<PensationPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/admin/nfc" element={<NfcAdminPanel />} />
        </Route>

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </NotificationProvider>
  );
}

export default App;