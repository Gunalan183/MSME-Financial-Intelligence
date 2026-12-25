import { CalendarClock, ChevronRight } from 'lucide-react';
import Card from '../common/Card';
import StatusBadge from '../common/StatusBadge';
import { inr } from '../../utils/format';

export default function UpcomingPayments({ items = [] }) {
  return (
    <Card
      title="Upcoming Payments"
      subtitle="Payments due soon"
      action={
        <button className="flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 transition-colors">
          View All <ChevronRight size={14} />
        </button>
      }
      className="h-full"
    >
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center mb-3">
            <CalendarClock size={24} className="text-brand-600" />
          </div>
          <p className="text-sm text-app-muted font-medium">No upcoming payments</p>
          <p className="text-xs text-app-muted/70 mt-1">You're all caught up!</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((p, i) => (
            <div
              key={i}
              className="flex items-center gap-3 p-2.5 rounded-xl bg-app-bg/50 hover:bg-app-bg transition-colors"
            >
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shrink-0">
                <CalendarClock size={16} className="text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-semibold text-app-text truncate">{p.name}</p>
                <p className="text-[11px] text-app-muted font-medium">Due: {p.due}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-[13px] font-bold text-app-text">{inr(p.amount)}</p>
                <StatusBadge status={p.status} className="mt-1" />
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
