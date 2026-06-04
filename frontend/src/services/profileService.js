import { apiRequest } from '../utils/api.js';

/**
 * Profile service for handling profile-related API calls
 * All API calls are authenticated and require a valid token
 */

export const profileService = {
  /**
   * Fetch current user's profile data
   * API: GET /profile/me
   * @returns {Promise<Object>} User profile data
   */
  async getMyProfile() {
    const response = await apiRequest('/profile/me', {
      method: 'GET',
    });
    return response.user;
  },

  /**
   * Update current user's profile
   * API: PUT /profile/me
   * @param {Object} profileData - Profile data to update
   * @param {string} profileData.name - Full name
   * @param {string} profileData.email - Email address
   * @param {string} profileData.phone - Phone number
   * @param {string} profileData.address - Address
   * @param {string} profileData.avatar - Avatar URL
   * @returns {Promise<Object>} Updated user profile data
   */
  async updateMyProfile(profileData) {
    const response = await apiRequest('/profile/me', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
    return response.user;
  },

  /**
   * Change user password
   * API: PUT /profile/change-password
   * @param {string} oldPassword - Current password
   * @param {string} newPassword - New password
   * @returns {Promise<Object>} Response message
   */
  async changePassword(oldPassword, newPassword) {
    const response = await apiRequest('/profile/change-password', {
      method: 'PUT',
      body: JSON.stringify({ oldPassword, newPassword }),
    });
    return response;
  },

  /**
   * Delete user account
   * API: DELETE /profile/me
   * @returns {Promise<Object>} Response message
   */
  async deleteMyAccount() {
    const response = await apiRequest('/profile/me', {
      method: 'DELETE',
    });
    return response;
  },

  /**
   * Get user profile by admin
   * API: GET /profile/admin/:userId
   * @param {string} userId - User ID to fetch
   * @returns {Promise<Object>} User profile data
   */
  async getUserProfileByAdmin(userId) {
    const response = await apiRequest(`/profile/admin/${userId}`, {
      method: 'GET',
    });
    return response.user;
  },
};
