import React, { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import HomePage from '../../pages/HomePage';
import LoadingScreen from './LoadingScreen';

const RootRedirect = () => {
  const { isAuthenticated, isLoading, user } = useSelector((state) => state.auth);

  // Show loading while checking authentication
  if (isLoading) {
    return <LoadingScreen />;
  }

  // If user is authenticated, redirect to dashboard
  if (isAuthenticated && user) {
    return <Navigate to="/dashboard" replace />;
  }

  // If not authenticated, show landing page
  return <HomePage />;
};

export default RootRedirect;
