import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ThemeToggle } from '../components/ThemeToggle';
import { useAuth } from '../context/AuthContext';
import './AppLayout.css';

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const displayName =
    [user?.first_name, user?.last_name].filter(Boolean).join(' ') || user?.email || 'User';

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <Link to="/chat" className="app-header__brand">
          PDF RAG
        </Link>
        <nav className="app-header__nav" aria-label="Main">
          <NavLink to="/chat" end>
            Chat
          </NavLink>
          <NavLink to="/profile">Profile</NavLink>
        </nav>
        <div className="app-header__user">
          <ThemeToggle />
          <span className="app-header__email" title={user?.email}>
            {displayName}
          </span>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => void handleLogout()}>
            Log out
          </button>
        </div>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}