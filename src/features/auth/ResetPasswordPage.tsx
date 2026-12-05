import { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import * as authApi from '../../api/auth';
import { Alert } from '../../components/Alert';
import { FormField } from '../../components/FormField';
import { AuthLayout } from '../../layout/AuthLayout';
import { getErrorMessage } from '../../utils/errors';

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const tokenFromUrl = searchParams.get('token') ?? '';
  const emailFromUrl = searchParams.get('email') ?? '';
  const state = location.state as { token?: string; email?: string } | null;

  const token = useMemo(
    () => state?.token || tokenFromUrl,
    [state?.token, tokenFromUrl]
  );

  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!token) {
      setError('Reset token is missing. Use the link from your email or verify your code first.');
      return;
    }

    if (newPassword !== confirm) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.resetPassword(token, newPassword, confirm);
      setSuccess(res.message || 'Password updated. You can sign in now.');
      setTimeout(() => navigate('/login', { replace: true }), 1200);
    } catch (err) {
      setError(getErrorMessage(err, 'Reset failed'));
    } finally {
      setLoading(false);
    }
  }

  const emailHint = state?.email || emailFromUrl;

  return (
    <AuthLayout
      title="Set new password"
      subtitle={emailHint ? `For ${emailHint}` : 'Choose a strong password for your account.'}
    >
      {error ? <Alert variant="error">{error}</Alert> : null}
      {success ? <Alert variant="success">{success}</Alert> : null}
      {!token ? (
        <Alert variant="info">
          Open the reset link from your email, or{' '}
          <Link className="link" to="/forgot-password/verify">
            enter your verification code
          </Link>
          .
        </Alert>
      ) : null}
      <form className="stack" onSubmit={(e) => void handleSubmit(e)}>
        <FormField label="New password" htmlFor="new_password">
          <input
            id="new_password"
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
            value={newPassword}
            onChange={(ev) => setNewPassword(ev.target.value)}
          />
        </FormField>
        <FormField label="Confirm password" htmlFor="confirm_password">
          <input
            id="confirm_password"
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
            value={confirm}
            onChange={(ev) => setConfirm(ev.target.value)}
          />
        </FormField>
        <button type="submit" className="btn btn--primary btn--block" disabled={loading || !token}>
          {loading ? 'Saving…' : 'Update password'}
        </button>
      </form>
      <p className="auth-footer">
        <Link to="/login">Back to sign in</Link>
      </p>
    </AuthLayout>
  );
}