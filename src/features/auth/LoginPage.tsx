import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import * as authApi from '../../api/auth';
import { Alert } from '../../components/Alert';
import { FormField } from '../../components/FormField';
import { useAuth } from '../../context/AuthContext';
import { AuthLayout } from '../../layout/AuthLayout';
import { getErrorMessage } from '../../utils/errors';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { applySession } = useAuth();
  const from = (location.state as { from?: string } | null)?.from ?? '/chat';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await authApi.login(email.trim(), password);
      if (!res.success || !res.data) {
        throw new Error(res.message || 'Login failed');
      }
      applySession(res.data);
      navigate(from, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Login failed'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to continue to your documents and chat.">
      {error ? <Alert variant="error">{error}</Alert> : null}
      <form className="stack" onSubmit={(e) => void handleSubmit(e)}>
        <FormField label="Email" htmlFor="email">
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(ev) => setEmail(ev.target.value)}
          />
        </FormField>
        <FormField label="Password" htmlFor="password">
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            minLength={6}
            value={password}
            onChange={(ev) => setPassword(ev.target.value)}
          />
        </FormField>
        <div className="row-between">
          <Link className="link" to="/forgot-password">
            Forgot password?
          </Link>
        </div>
        <button type="submit" className="btn btn--primary btn--block" disabled={loading}>
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <p className="auth-footer">
        No account? <Link to="/register">Create one</Link>
      </p>
    </AuthLayout>
  );
}