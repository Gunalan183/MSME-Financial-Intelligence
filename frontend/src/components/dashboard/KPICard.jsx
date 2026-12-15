import { TrendingUp, TrendingDown, IndianRupee, Wallet, HandCoins, CreditCard, LineChart } from 'lucide-react';
import { inrCompact } from '../../utils/format';

const configs = {
  revenue: { icon: IndianRupee, iconBg: 'bg-emerald-50', iconColor: 'text-success-600', bar: 'bg-emerald-500' },
  expenses: { icon: Wallet, iconBg: 'bg-red-50', iconColor: 'text-danger-500', bar: 'bg-red-500' },
  net: { icon: LineChart, iconBg: 'bg-blue-50', iconColor: 'text-brand-600', bar: 'bg-brand-600' },
  receivables: { icon: HandCoins, iconBg: 'bg-purple-50', iconColor: 'text-purple-600', bar: 'bg-purple-600' },
  payables: { icon: CreditCard, iconBg: 'bg-teal-50', iconColor: 'text-teal-500', bar: 'bg-teal-500' },
};

export default function KPICard({ type = 'revenue', title, value, change, status, sub }) {
  const { icon: Icon, iconBg, iconColor } = configs[type] || configs.revenue;
  const isPositive = typeof change === 'string' && change.trim().startsWith('+');

  return (
    <div className="bg-white rounded-2xl border border-app-border shadow-[0_1px_3px_rgba(16,29,53,0.06)] p-4 flex flex-col justify-between min-h-[118px]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px] font-medium text-app-muted uppercase tracking-wide">{title}</p>
          <p className="text-[22px] font-bold text-app-text mt-1.5">{inrCompact(value)}</p>
        </div>
        <div className={`w-9 h-9 rounded-xl ${iconBg} flex items-center justify-center`}>
          <Icon size={18} className={iconColor} />
        </div>
      </div>
      <div className="mt-2 flex items-center gap-1.5 text-[11px]">
        {change && (
          <span className={`inline-flex items-center gap-0.5 font-semibold ${isPositive ? 'text-success-600' : 'text-danger-500'}`}>
            {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {change}
          </span>
        )}
        <span className="text-app-muted">{status || sub || ''}</span>
      </div>
    </div>
  );
}
