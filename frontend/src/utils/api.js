import { env } from '../config/env.js';

const STORAGE_KEY = 'relife.auth';

function getToken() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    return session?.token || null;
  } catch {
    return null;
  }
}

/**
 * Makes an authenticated API request with automatic token handling
 * @param {string} endpoint - API endpoint path (e.g., '/profile/me')
 * @param {Object} options - Fetch options
 * @returns {Promise<Object>} Response data
 */
export async function apiRequest(endpoint, options = {}) {
  const token = getToken();
  const baseUrl = env.apiBaseUrl || 'http://localhost:3001';
  const url = `${baseUrl}${endpoint}`;

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(url, config);
    
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Request failed');
    }

    return data;
  } catch (error) {
    if (error.name === 'SyntaxError') {
      throw new Error('Invalid response from server');
    }
    throw error;
  }
}

/**
 * Makes an authenticated API request with FormData (for file uploads)
 * @param {string} endpoint - API endpoint path
 * @param {FormData} formData - FormData object
 * @returns {Promise<Object>} Response data
 */
export async function apiUpload(endpoint, formData) {
  const token = getToken();
  const baseUrl = env.apiBaseUrl || 'http://localhost:3001';
  const url = `${baseUrl}${endpoint}`;

  const headers = {};

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Upload failed');
    }

    return data;
  } catch (error) {
    if (error.name === 'SyntaxError') {
      throw new Error('Invalid response from server');
    }
    throw error;
  }
}
