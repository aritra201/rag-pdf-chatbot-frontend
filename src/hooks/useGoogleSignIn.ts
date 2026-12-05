import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import * as authApi from '../api/auth';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/errors';

export function useGoogleSignIn() {
  const navigate = useNavigate();
  const location = useLocation();
  const { applySession } = useAuth();
  const from = (location.state as { from?: string } | null)?.from ?? '/chat';

  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleError, setGoogleError] = useState<string | null>(null);

  async function signInWithGoogle(idToken: string) {
    setGoogleError(null);
    setGoogleLoading(true);
    try {
      const res = await authApi.googleAuth(idToken);
      if (!res.success || !res.data) {
        throw new Error(res.message || 'Google sign-in failed');
      }
      applySession(res.data);
      navigate(from, { replace: true });
    } catch (err) {
      setGoogleError(getErrorMessage(err, 'Google sign-in failed'));
    } finally {
      setGoogleLoading(false);
    }
  }

  return {
    signInWithGoogle,
    googleLoading,
    googleError,
    setGoogleError,
  };
}