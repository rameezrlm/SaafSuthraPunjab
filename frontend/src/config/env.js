export const env = {
  appName: import.meta.env.VITE_RELIFE_APP_NAME || 'Relife',
  brandPrimary: import.meta.env.VITE_RELIFE_BRAND_PRIMARY || '#10B981',
  // During development, Vite proxies /auth and /logout to localhost:3000
  // so we use '' as base. For production, set this to your actual API URL.
  apiBaseUrl: import.meta.env.VITE_RELIFE_API_BASE_URL || '',
};
