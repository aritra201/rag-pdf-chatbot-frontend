import { Link } from 'react-router-dom';
import './AuthLayout.css';

interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="auth-layout">
      <div className="auth-layout__panel">
        <Link to="/" className="auth-layout__brand">
          PDF RAG
        </Link>
        <h1>{title}</h1>
        {subtitle ? <p className="auth-layout__subtitle">{subtitle}</p> : null}
        <div className="auth-layout__content">{children}</div>
      </div>
    </div>
  );
}