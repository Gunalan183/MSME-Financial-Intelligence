import { CalendarClock, ChevronRight } from 'lucide-react';
import Card from '../common/Card';
import StatusBadge from '../common/StatusBadge';
import { inr } from '../../utils/format';

export default function UpcomingPayments({ items = [] }) {
  return (
    <Card
      title="Upcoming Payments"
      action={<button className="text-xs font-medium text-brand-600 hover:underline flex items-center gap-0.5">View All <ChevronRight size={13} /></button>}
    >
      {items.length === 0 ? (
        <p className="text-[13px] text-app-muted py-6 text-center">No upcoming payments.</p>
      ) : (
        <div className="space-y-3">
          {items.map((p, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                <CalendarClock size={15} className="text-brand-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-medium text-app-text truncate">{p.name}</p>
                <p className="text-[11px] text-app-muted">Due: {p.due}</p>
              </div>
              <div className="text-right">
                <p className="text-[13px] font-semibold text-app-text">{inr(p.amount)}</p>
                <StatusBadge status={p.status} className="mt-0.5" />
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
