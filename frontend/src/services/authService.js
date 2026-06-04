/**
 * authService.js
 * All authentication-related API calls wired to the real backend.
 * Replaces the old mock implementation.
 */

import { apiClient, setStoredToken } from '../utils/apiClient.js';

export const authService = {
  /**
   * Login an existing user (user, ngo, or admin).
   * Returns { token, user }
   */
  async login({ email, password, roleHint }) {
    const data = await apiClient.post('/auth/login', { email, password, roleHint });
    if (data.token) setStoredToken(data.token);
    return data; // { success, token, user: { id, name, role } }
  },

  async verifyAdminOTP({ email, otp }) {
    const data = await apiClient.post('/auth/admin-verify-otp', { email, otp });
    if (data.token) setStoredToken(data.token);
    return data;
  },

  /**
   * Register a new regular user.
   * Returns { token, user }
   */
  async registerUser({ name, email, password, phone, role }) {
    const data = await apiClient.post('/auth/signup', { name, email, password, phone, role });
    if (data.token) setStoredToken(data.token);
    return data;
  },

  /**
   * Register a new NGO account.
   * Returns { token, user, ngo }
   */
  async registerNGO(payload) {
    const data = await apiClient.post('/auth/ngo-signup', payload);
    if (data.token) setStoredToken(data.token);
    return data;
  },

  /**
   * Logout the current user. Clears local token.
   */
  async logout() {
    try {
      await apiClient.post('/logout', {});
    } catch {
      // best-effort — always clear locally
    } finally {
      setStoredToken(null);
    }
  },

  /**
   * Send forgot-password OTP to the given email.
   */
  async forgotPassword(email) {
    return apiClient.post('/auth/forgot-password', { email });
  },

  /**
   * Resend OTP for either signup or forgot password mode.
   * Backend expects { email, mode }
   */
  async resendOTP(email, mode) {
    return apiClient.post('/auth/resend-otp', { email, mode });
  },

  /**
   * Verify the OTP for password reset.
   * Backend expects { email, resetOTP }
   */
  async verifyOTP(email, otp) {
    return apiClient.post('/auth/verify-otp', { email, resetOTP: otp });
  },

  /**
   * Reset password after OTP is verified.
   * Backend expects { email, resetOTP, password }
   */
  async resetPassword(email, otp, password) {
    return apiClient.post('/auth/reset-password', { email, resetOTP: otp, password });
  },
};
