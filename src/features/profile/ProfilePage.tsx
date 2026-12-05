import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as userApi from '../../api/user';
import { Alert } from '../../components/Alert';
import type { UserProfile } from '../../types/api';
import { getErrorMessage } from '../../utils/errors';
import './ProfilePage.css';

function formatDate(value?: string) {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString();
}

export function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await userApi.fetchProfile();
        if (!res.success || !res.data) {
          throw new Error(res.message || 'Could not load profile');
        }
        if (!cancelled) setProfile(res.data);
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err, 'Could not load profile'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="page profile-page">
      <header className="page__header">
        <h1>Your profile</h1>
        <p className="page__subtitle">Account details and security settings.</p>
      </header>

      {error ? <Alert variant="error">{error}</Alert> : null}

      {loading ? (
        <p className="muted">Loading profile…</p>
      ) : profile ? (
        <div className="profile-card">
          <dl className="profile-card__grid">
            <ProfileRow label="Name" value={[profile.first_name, profile.last_name].filter(Boolean).join(' ') || '—'} />
            <ProfileRow label="Email" value={profile.email} />
            <ProfileRow label="Phone" value={profile.phone || '—'} />
            <ProfileRow label="Status" value={profile.status || '—'} />
            <ProfileRow label="Sign-in method" value={profile.auth_provider || '—'} />
            <ProfileRow label="Updated" value={formatDate(profile.updated_at)} />
          </dl>
          <div className="profile-card__actions">
            <Link to="/profile/change-password" className="btn btn--primary">
              Change password
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </>
  );
}