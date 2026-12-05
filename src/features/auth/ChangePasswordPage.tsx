import { useState } from 'react';
import { Link } from 'react-router-dom';
import * as authApi from '../../api/auth';
import { Alert } from '../../components/Alert';
import { FormField } from '../../components/FormField';
import { getErrorMessage } from '../../utils/errors';
import './ChangePasswordPage.css';

export function ChangePasswordPage() {
  const [current, setCurrent] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (newPassword !== confirm) {
      setError('New passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.changePassword(current, newPassword, confirm);
      setSuccess(res.message || 'Password changed successfully');
      setCurrent('');
      setNewPassword('');
      setConfirm('');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not change password'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page profile-section">
      <div className="profile-section__head">
        <h2>Change password</h2>
        <Link to="/profile" className="link">
          ← Back to profile
        </Link>
      </div>
      {error ? <Alert variant="error">{error}</Alert> : null}
      {success ? <Alert variant="success">{success}</Alert> : null}
      <form className="stack profile-form" onSubmit={(e) => void handleSubmit(e)}>
        <FormField label="Current password" htmlFor="current_password">
          <input
            id="current_password"
            type="password"
            autoComplete="current-password"
            required
            minLength={6}
            value={current}
            onChange={(ev) => setCurrent(ev.target.value)}
          />
        </FormField>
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
        <FormField label="Confirm new password" htmlFor="confirm_password">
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
        <button type="submit" className="btn btn--primary" disabled={loading}>
          {loading ? 'Updating…' : 'Update password'}
        </button>
      </form>
    </div>
  );
}