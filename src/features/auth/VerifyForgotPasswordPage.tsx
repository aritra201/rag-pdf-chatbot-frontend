import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import * as authApi from '../../api/auth';
import { Alert } from '../../components/Alert';
import { FormField } from '../../components/FormField';
import { AuthLayout } from '../../layout/AuthLayout';
import { getErrorMessage } from '../../utils/errors';

export function VerifyForgotPasswordPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const stateEmail = (location.state as { email?: string } | null)?.email ?? '';

  const [email, setEmail] = useState(stateEmail);
  const [otp, setOtp] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await authApi.verifyForgotPasswordOtp(email.trim(), otp.trim());
      if (!res.success || !res.data?.token) {
        throw new Error(res.message || 'Verification failed');
      }
      navigate('/reset-password', {
        state: { token: res.data.token, email: res.data.email },
      });
    } catch (err) {
      setError(getErrorMessage(err, 'Verification failed'));
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setError(null);
    setResending(true);
    try {
      await authApi.resendForgotPasswordOtp(email.trim());
    } catch (err) {
      setError(getErrorMessage(err, 'Could not resend code'));
    } finally {
      setResending(false);
    }
  }

  return (
    <AuthLayout title="Enter reset code" subtitle="Use the code from your email, or open the reset link we sent.">
      {error ? <Alert variant="error">{error}</Alert> : null}
      <form className="stack" onSubmit={(e) => void handleSubmit(e)}>
        <FormField label="Email" htmlFor="email">
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(ev) => setEmail(ev.target.value)}
          />
        </FormField>
        <FormField label="Verification code" htmlFor="otp">
          <input
            id="otp"
            inputMode="numeric"
            pattern="\d{6}"
            maxLength={6}
            required
            value={otp}
            onChange={(ev) => setOtp(ev.target.value.replace(/\D/g, '').slice(0, 6))}
          />
        </FormField>
        <button type="submit" className="btn btn--primary btn--block" disabled={loading}>
          {loading ? 'Verifying…' : 'Continue'}
        </button>
      </form>
      <button
        type="button"
        className="btn btn--ghost btn--block"
        disabled={resending || !email}
        onClick={() => void handleResend()}
      >
        {resending ? 'Sending…' : 'Resend code'}
      </button>
      <p className="auth-footer">
        <Link to="/login">Back to sign in</Link>
      </p>
    </AuthLayout>
  );
}