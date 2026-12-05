import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import * as authApi from '../../api/auth';
import { Alert } from '../../components/Alert';
import { FormField } from '../../components/FormField';
import { AuthLayout } from '../../layout/AuthLayout';
import { getErrorMessage } from '../../utils/errors';

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      const res = await authApi.forgotPassword(email.trim());
      setInfo(res.message || 'Check your email for reset instructions.');
      navigate('/forgot-password/verify', { state: { email: email.trim() } });
    } catch (err) {
      setError(getErrorMessage(err, 'Request failed'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Forgot password" subtitle="We will send a reset link and a verification code.">
      {error ? <Alert variant="error">{error}</Alert> : null}
      {info ? <Alert variant="info">{info}</Alert> : null}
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
        <button type="submit" className="btn btn--primary btn--block" disabled={loading}>
          {loading ? 'Sending…' : 'Send reset instructions'}
        </button>
      </form>
      <p className="auth-footer">
        <Link to="/login">Back to sign in</Link>
      </p>
    </AuthLayout>
  );
}