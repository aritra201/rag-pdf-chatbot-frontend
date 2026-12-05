import { GoogleLogin, type CredentialResponse } from '@react-oauth/google';
import { Alert } from './Alert';
import './GoogleSignInSection.css';

interface GoogleSignInSectionProps {
  disabled?: boolean;
  onCredential: (idToken: string) => void;
  onError?: (message: string) => void;
}

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() ?? '';

export function GoogleSignInSection({ disabled, onCredential, onError }: GoogleSignInSectionProps) {
  if (!clientId) {
    return (
      <Alert variant="info">
        Google sign-in is not configured. Set <code>VITE_GOOGLE_CLIENT_ID</code> in the frontend{' '}
        <code>.env</code> (same OAuth client as backend <code>GOOGLE_CLIENT_ID</code>).
      </Alert>
    );
  }

  function handleSuccess(response: CredentialResponse) {
    const token = response.credential;
    if (!token) {
      onError?.('Google did not return a sign-in token.');
      return;
    }
    onCredential(token);
  }

  return (
    <div className={`google-signin ${disabled ? 'google-signin--disabled' : ''}`}>
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={() => onError?.('Google sign-in was cancelled or failed.')}
        theme="outline"
        size="large"
        text="continue_with"
        shape="rectangular"
        width="360"
      />
    </div>
  );
}