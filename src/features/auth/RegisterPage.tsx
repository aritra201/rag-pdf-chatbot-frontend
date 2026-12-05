import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import * as authApi from '../../api/auth';
import { Alert } from '../../components/Alert';
import { AuthDivider } from '../../components/AuthDivider';
import { FormField } from '../../components/FormField';
import { GoogleSignInSection } from '../../components/GoogleSignInSection';
import { useGoogleSignIn } from '../../hooks/useGoogleSignIn';
import { AuthLayout } from '../../layout/AuthLayout';
import { getErrorMessage } from '../../utils/errors';

export function RegisterPage() {
  const navigate = useNavigate();
  const { signInWithGoogle, googleLoading, googleError, setGoogleError } = useGoogleSignIn();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const busy = loading || googleLoading;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setGoogleError(null);

    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.register(email.trim(), password);
      if (!res.success) {
        throw new Error(res.message || 'Registration failed');
      }
      navigate('/register/verify', { state: { email: email.trim() } });
    } catch (err) {
      setError(getErrorMessage(err, 'Registration failed'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Create account"
      subtitle="Sign up with Google instantly, or register with email and a verification code."
    >
      {error ? <Alert variant="error">{error}</Alert> : null}
      {googleError ? <Alert variant="error">{googleError}</Alert> : null}
      <GoogleSignInSection
        disabled={busy}
        onCredential={(token) => void signInWithGoogle(token)}
        onError={(message) => setGoogleError(message)}
      />
      <AuthDivider />
      <form className="stack" onSubmit={(e) => void handleSubmit(e)}>
        <FormField label="Email" htmlFor="email">
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(ev) => setEmail(ev.target.value)}
            disabled={busy}
          />
        </FormField>
        <FormField label="Password" htmlFor="password">
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
            value={password}
            onChange={(ev) => setPassword(ev.target.value)}
            disabled={busy}
          />
        </FormField>
        <FormField label="Confirm password" htmlFor="confirm">
          <input
            id="confirm"
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
            value={confirm}
            onChange={(ev) => setConfirm(ev.target.value)}
            disabled={busy}
          />
        </FormField>
        <button type="submit" className="btn btn--primary btn--block" disabled={busy}>
          {loading ? 'Creating…' : 'Sign up with email'}
        </button>
      </form>
      <p className="auth-footer">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </AuthLayout>
  );
}