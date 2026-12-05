import type { PublicUser } from '../../types/api';
import './ChatAvatar.css';

function userInitials(user: PublicUser | null): string {
  const first = user?.first_name?.trim();
  const last = user?.last_name?.trim();
  if (first || last) {
    const letters = `${first?.[0] ?? ''}${last?.[0] ?? ''}`.toUpperCase();
    if (letters) return letters;
  }
  const email = user?.email?.trim();
  if (email) return email.slice(0, 2).toUpperCase();
  return 'U';
}

function RagAssistantIcon() {
  return (
    <svg className="chat-avatar__icon" viewBox="0 0 24 24" aria-hidden focusable="false">
      <path
        fill="currentColor"
        d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 0 2h-1.07A7.001 7.001 0 0 1 13 22h-2a7.001 7.001 0 0 1-6.93-6H3a1 1 0 0 1 0-2h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2Zm-1 9a1 1 0 0 0 0 2h2a1 1 0 1 0 0-2h-2Zm-5 3a1 1 0 1 0 0 2h12a1 1 0 1 0 0-2H6Z"
      />
    </svg>
  );
}

interface ChatAvatarProps {
  role: 'user' | 'assistant';
  user: PublicUser | null;
}

export function ChatAvatar({ role, user }: ChatAvatarProps) {
  const isUser = role === 'user';
  const label = isUser ? 'You' : 'RAG assistant';

  return (
    <div
      className={`chat-avatar chat-avatar--${role}`}
      role="img"
      aria-label={label}
      title={label}
    >
      {isUser ? (
        <span className="chat-avatar__initials">{userInitials(user)}</span>
      ) : (
        <RagAssistantIcon />
      )}
    </div>
  );
}