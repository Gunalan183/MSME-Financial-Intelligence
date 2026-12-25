import { ChevronRight, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Card from '../common/Card';
import StatusBadge from '../common/StatusBadge';
import { shortDate, inr } from '../../utils/format';

export default function RecentTransactions({ rows = [] }) {
  const navigate = useNavigate();
  return (
    <Card
      title="Recent Transactions"
      subtitle="Latest financial activity"
      action={
        <button
          onClick={() => navigate('/transactions')}
          className="flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 transition-colors"
        >
          View All <ChevronRight size={14} />
        </button>
      }
      className="h-full"
    >
      {rows.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center mb-4">
            <ArrowUpRight size={28} className="text-slate-400" />
          </div>
          <p className="text-sm font-semibold text-app-text">No transactions yet</p>
          <p className="text-xs text-app-muted mt-1">Add your first transaction to get started</p>
        </div>
      ) : (
        <div className="space-y-2">
          {rows.map((t) => {
            const isIncome = t.rawType === 'income';
            return (
              <div
                key={t.id}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-app-bg/70 transition-colors group cursor-pointer"
                onClick={() => navigate('/transactions')}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  isIncome
                    ? 'bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-emerald-200'
                    : 'bg-gradient-to-br from-red-500 to-red-600 shadow-red-200'
                } shadow-lg`}>
                  {isIncome ? (
                    <ArrowUpRight size={18} className="text-white" />
                  ) : (
                    <ArrowDownRight size={18} className="text-white" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-app-text truncate group-hover:text-brand-700 transition-colors">
                    {t.description}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[11px] text-app-muted font-medium">{shortDate(t.date)}</span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                      isIncome ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {t.type}
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className={`text-[14px] font-bold ${isIncome ? 'text-emerald-600' : 'text-red-600'}`}>
                    {isIncome ? '+' : '-'}{inr(t.amount)}
                  </p>
                  <StatusBadge status={t.status} className="mt-1" />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
