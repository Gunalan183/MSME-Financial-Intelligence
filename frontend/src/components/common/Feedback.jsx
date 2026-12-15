export function Spinner({ className = '' }) {
  return (
    <div className={`flex items-center justify-center py-12 ${className}`}>
      <div className="w-8 h-8 border-[3px] border-app-border border-t-brand-600 rounded-full animate-spin" />
    </div>
  );
}

export function EmptyState({ title = 'No data yet', message = 'Records will appear here once added.', action }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="w-12 h-12 rounded-full bg-app-bg border border-app-border flex items-center justify-center mb-3">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
          <path d="M3 3v18h18" /><path d="M7 14l4-4 3 3 5-6" />
        </svg>
      </div>
      <p className="text-sm font-medium text-app-text">{title}</p>
      <p className="text-xs text-app-muted mt-1">{message}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
