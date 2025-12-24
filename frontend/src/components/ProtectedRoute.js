import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);

  // If the app is still fetching the user, show a loading screen
  // This prevents the "bounce back" to login
  if (loading) {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }

  // Only if loading is DONE and there is still no user, redirect
  if (!user) {
    return <Navigate to="/login" />;
  }

  return children;
};

export default ProtectedRoute;