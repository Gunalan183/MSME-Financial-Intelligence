import { ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Card from '../common/Card';
import StatusBadge from '../common/StatusBadge';
import { shortDate, inr } from '../../utils/format';

export default function RecentTransactions({ rows = [] }) {
  const navigate = useNavigate();
  return (
    <Card
      title="Recent Transactions"
      action={<button onClick={() => navigate('/transactions')} className="text-xs font-medium text-brand-600 hover:underline flex items-center gap-0.5">View All <ChevronRight size={13} /></button>}
      className="lg:col-span-2"
    >
      {rows.length === 0 ? (
        <p className="text-[13px] text-app-muted py-8 text-center">No transactions yet.</p>
      ) : (
        <div className="overflow-x-auto -mx-5 px-5">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wide text-app-muted border-b border-app-border">
                <th className="pb-2.5 font-medium">Date</th>
                <th className="pb-2.5 font-medium">Description</th>
                <th className="pb-2.5 font-medium">Type</th>
                <th className="pb-2.5 font-medium text-right">Amount</th>
                <th className="pb-2.5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((t) => (
                <tr key={t.id} className="border-b border-app-border/50 last:border-0 hover:bg-app-bg/50">
                  <td className="py-2.5 text-app-muted whitespace-nowrap">{shortDate(t.date)}</td>
                  <td className="py-2.5 font-medium text-app-text">{t.description}</td>
                  <td className="py-2.5">
                    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${t.rawType === 'income' ? 'bg-emerald-50 text-success-600' : 'bg-red-50 text-danger-500'}`}>
                      {t.type}
                    </span>
                  </td>
                  <td className={`py-2.5 text-right font-semibold whitespace-nowrap ${t.rawType === 'income' ? 'text-success-600' : 'text-danger-500'}`}>
                    {t.rawType === 'income' ? '+' : '-'}{inr(t.amount)}
                  </td>
                  <td className="py-2.5"><StatusBadge status={t.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
