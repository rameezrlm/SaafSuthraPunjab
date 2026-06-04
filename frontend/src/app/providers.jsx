import React from 'react';
import PropTypes from 'prop-types';
import { ToastProvider } from '../contexts/ToastContext.jsx';
import { AuthProvider } from '../contexts/AuthContext.jsx';
import { AppDataProvider } from '../contexts/AppDataContext.jsx';
import { ConfirmProvider } from '../contexts/ConfirmContext.jsx';

export function AppProviders({ children }) {
  return (
    <ToastProvider>
      <ConfirmProvider>
        <AuthProvider>
          <AppDataProvider>{children}</AppDataProvider>
        </AuthProvider>
      </ConfirmProvider>
    </ToastProvider>
  );
}

AppProviders.propTypes = {
  children: PropTypes.node.isRequired,
};

