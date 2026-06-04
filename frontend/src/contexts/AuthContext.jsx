import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { authService } from '../services/authService.js';
import { apiClient, getStoredToken, setStoredToken } from '../utils/apiClient.js';

const AuthContext = createContext(null);
const USER_KEY = 'relife.user';

function loadStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  // user object: { id, name, email, role, ... }
  const [user, setUser] = useState(() => loadStoredUser());

  // Persist user to localStorage whenever it changes
  useEffect(() => {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_KEY);
  }, [user]);

  // Background user status and NGO verification sync on mount
  useEffect(() => {
    const token = getStoredToken();
    const currentUser = loadStoredUser();
    if (token && currentUser) {
      apiClient.get('/profile/me')
        .then(res => {
          if (res.success && res.user) {
            const nextUser = {
              id: res.user._id || res.user.id,
              name: res.user.name,
              email: res.user.email,
              role: res.user.role,
              avatar: res.user.avatar?.url || res.user.avatar || "",
              ngoProfileComplete: res.user.ngoProfileComplete,
              ngoStatus: res.user.ngoStatus,
              isSuperAdmin: res.user.isSuperAdmin || false,
            };
            // Only trigger state update if status or other fields changed
            setUser(prev => {
              if (
                prev &&
                prev.id === nextUser.id &&
                prev.name === nextUser.name &&
                prev.email === nextUser.email &&
                prev.role === nextUser.role &&
                prev.avatar === nextUser.avatar &&
                prev.ngoProfileComplete === nextUser.ngoProfileComplete &&
                prev.ngoStatus === nextUser.ngoStatus &&
                prev.isSuperAdmin === nextUser.isSuperAdmin
              ) {
                return prev;
              }
              return nextUser;
            });
          }
        })
        .catch(err => {
          console.error("Failed to auto-sync user profile:", err);
        });
    }
  }, []);

  const value = useMemo(() => ({
    user,
    isAuthenticated: Boolean(user),
    role: user?.role ?? 'guest',
    ngoProfileComplete: Boolean(user?.ngoProfileComplete),
    ngoStatus: user?.ngoStatus,

    /**
     * Login with email + password.
     */
    async login({ email, password, roleHint }) {
      const data = await authService.login({ email, password, roleHint });
      if (data.requireOTP) {
        return { requireOTP: true, email: data.email };
      }
      const nextUser = {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email ?? email,
        role: data.user.role,
        avatar: data.user.avatar,
        ngoProfileComplete: data.user.ngoProfileComplete,
        ngoStatus: data.user.ngoStatus,
        isSuperAdmin: data.user.isSuperAdmin || false,
      };
      setUser(nextUser);
      return { user: nextUser, token: data.token };
    },

    async verifyAdminOTP({ email, otp }) {
      const data = await authService.verifyAdminOTP({ email, otp });
      const nextUser = {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email ?? email,
        role: data.user.role,
        avatar: data.user.avatar || "",
        ngoProfileComplete: true,
        ngoStatus: null,
        isSuperAdmin: data.user.isSuperAdmin || false,
      };
      setUser(nextUser);
      return { user: nextUser, token: data.token };
    },

    /**
     * Register a regular user (role === 'user') or NGO.
     * For 'user': calls /auth/signup
     * For 'ngo': calls /auth/ngo-signup with the full payload
     */
    async register(payload) {
      // Always use the standard register flow for the first step (Name, Email, Password, Role)
      // This ensures OTP is sent. NGO details will be collected later.
      const data = await authService.registerUser(payload);
      // Do NOT set user in context yet; they must verify OTP first.
      return { data };
    },

    /**
     * Set user from Google OAuth callback (called by GoogleAuthCallbackPage).
     */
    loginWithGoogle({ user: u, token }) {
      setStoredToken(token);
      const nextUser = {
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role || 'user',
        avatar: u.avatar || '',
        ngoProfileComplete: true,
      };
      setUser(nextUser);
    },

    /**
     * Logout — calls backend then clears local state.
     */
    async logout() {
      sessionStorage.setItem('relife.logging_out', 'true');
      await authService.logout();
      setUser(null);
    },

    /**
     * Patch local user fields (e.g. after profile update).
     */
    updateUser(patch) {
      setUser((prev) => (prev ? { ...prev, ...patch } : prev));
    },
  }), [user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
