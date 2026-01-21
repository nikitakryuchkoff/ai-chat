import { memo } from 'react';

export const UserIcon = () => (
  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);

export const BotIcon = () => (
  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
);

export const ChatIcon = () => (
  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
  </svg>
);

export const SendIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
  </svg>
);

export const BoltIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
  </svg>
);

export const StopIcon = () => (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
    <rect x="6" y="6" width="12" height="12" rx="1" />
  </svg>
);

export const ArrowDownIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
  </svg>
);

export const Avatar = memo(({ role }: { role: 'user' | 'assistant' }) => (
  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
    role === 'user' 
      ? 'bg-gradient-to-br from-indigo-500 to-purple-600' 
      : 'bg-gradient-to-br from-emerald-500 to-teal-600'
  }`}>
    {role === 'user' ? <UserIcon /> : <BotIcon />}
  </div>
));

Avatar.displayName = 'Avatar';

export const LoadingDots = memo(() => (
  <span className="flex items-center gap-1 text-xs text-[var(--accent)]">
    <span className="loading-dot w-1 h-1 rounded-full bg-[var(--accent)]" />
    <span className="loading-dot w-1 h-1 rounded-full bg-[var(--accent)]" />
    <span className="loading-dot w-1 h-1 rounded-full bg-[var(--accent)]" />
  </span>
));

LoadingDots.displayName = 'LoadingDots';

export const Button = memo(({ 
  onClick, 
  disabled, 
  variant = 'primary',
  children 
}: { 
  onClick: () => void; 
  disabled?: boolean; 
  variant?: 'primary' | 'success' | 'danger' | 'ghost';
  children: React.ReactNode;
}) => {
  const variants = {
    primary: 'bg-[var(--accent)] text-white hover:bg-[var(--accent-dim)]',
    success: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30',
    danger: 'bg-red-500/20 text-red-400 border border-red-500/20 hover:bg-red-500/30',
    ghost: 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] border border-[var(--border)] hover:bg-[var(--bg-primary)] hover:text-[var(--text-primary)]',
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`h-12 px-4 rounded-xl font-medium text-sm transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed ${variants[variant]}`}
    >
      {children}
    </button>
  );
});

Button.displayName = 'Button';
