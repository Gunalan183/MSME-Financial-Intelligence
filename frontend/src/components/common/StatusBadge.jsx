const styles = {
  completed: 'bg-emerald-50 text-success-600 border-emerald-200',
  paid: 'bg-emerald-50 text-success-600 border-emerald-200',
  pending: 'bg-amber-50 text-amber-600 border-amber-200',
  overdue: 'bg-red-50 text-danger-500 border-red-200',
  scheduled: 'bg-blue-50 text-brand-600 border-blue-200',
  failed: 'bg-red-50 text-danger-500 border-red-200',
};

export default function StatusBadge({ status, className = '' }) {
  const key = String(status || '').toLowerCase();
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border capitalize ${styles[key] || 'bg-slate-50 text-app-muted border-slate-200'} ${className}`}>
      {status}
    </span>
  );
}
