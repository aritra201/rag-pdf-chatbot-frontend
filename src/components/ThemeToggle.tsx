import { useTheme } from '../context/ThemeContext';
import './ThemeToggle.css';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      className="theme-toggle btn btn--ghost btn--sm"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
    >
      <span className="theme-toggle__icon" aria-hidden>
        {isDark ? (
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
            <path d="M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm0 2a1 1 0 0 1-1-1v-1.06a1 1 0 1 1 2 0V19a1 1 0 0 1-1 1Zm0-15a1 1 0 0 1-1-1V3a1 1 0 1 1 2 0v1a1 1 0 0 1-1 1Zm9 7a1 1 0 0 1-1 1h-1.06a1 1 0 1 1 0-2H20a1 1 0 0 1 1 1ZM6.06 12a1 1 0 0 1-1 1H4a1 1 0 0 1 0-2h1.06a1 1 0 0 1 1 1Zm10.48 6.48a1 1 0 0 1 0 1.42l-.75.75a1 1 0 1 1-1.42-1.42l.75-.75a1 1 0 0 1 1.42 0ZM8.63 7.05a1 1 0 0 1 0 1.42l-.75.75A1 1 0 0 1 6.46 7.8l.75-.75a1 1 0 0 1 1.42 0Zm8.84 0a1 1 0 0 1 1.42 0l.75.75a1 1 0 1 1-1.42 1.42l-.75-.75a1 1 0 0 1 0-1.42ZM8.63 16.95a1 1 0 0 1 1.42 0l.75.75a1 1 0 1 1-1.42 1.42l-.75-.75a1 1 0 0 1 0-1.42Z" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
            <path d="M21 14.5A7.5 7.5 0 0 1 9.5 3 6.5 6.5 0 1 0 21 14.5Z" />
          </svg>
        )}
      </span>
      <span className="theme-toggle__label">{isDark ? 'Light' : 'Dark'}</span>
    </button>
  );
}