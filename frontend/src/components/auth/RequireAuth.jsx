import React from 'react';
import PropTypes from 'prop-types';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';

export function RequireAuth({ children }) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    const wasLoggingOut = sessionStorage.getItem('relife.logging_out');
    if (wasLoggingOut) {
      sessionStorage.removeItem('relife.logging_out');
      return <Navigate to="/" replace />;
    }
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (user?.role === 'ngo' && !user?.ngoProfileComplete && location.pathname !== '/ngo/setup') {
    return <Navigate to="/ngo/setup" replace />;
  }

  return children;
}

RequireAuth.propTypes = {
  children: PropTypes.node.isRequired,
};

