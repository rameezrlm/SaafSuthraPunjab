/**
 * GoogleAuthCallbackPage.jsx
 *
 * After the backend completes Google OAuth it redirects to:
 *   http://localhost:5173/auth/google-callback?token=...&user=...
 *
 * This page reads those query params, persists the session, and
 * navigates the user to the appropriate route.
 *
 * Backend update required in googleAuthController.js:
 *   res.redirect(`http://localhost:5173/auth/google-callback?token=${token}&user=${encodeURIComponent(JSON.stringify(user))}`);
 */

import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';

export function GoogleAuthCallbackPage() {
  const { loginWithGoogle } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [error, setError] = useState('');

  useEffect(() => {
    const token = searchParams.get('token');
    const userRaw = searchParams.get('user');

    if (!token || !userRaw) {
      setError('Google login failed. No session data received.');
      return;
    }

    try {
      const user = JSON.parse(decodeURIComponent(userRaw));
      loginWithGoogle({ user, token });
      pushToast({ type: 'success', title: 'Welcome!', message: `Signed in as ${user.name}.` });
      const dest = user.role === 'admin' ? '/admin' : '/';
      navigate(dest, { replace: true });
    } catch {
      setError('Failed to parse session. Please try again.');
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center">
        <p className="text-red-600 font-semibold">{error}</p>
        <button
          onClick={() => navigate('/user-login', { replace: true })}
          className="h-10 px-6 rounded-md bg-[#23b26d] text-white font-semibold hover:bg-[#1e965c] transition-colors"
        >
          Back to Login
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <Loader2 className="h-10 w-10 text-[#23b26d] animate-spin" />
      <p className="text-[#6e6e6e] font-medium">Completing Google sign-in…</p>
    </div>
  );
}
