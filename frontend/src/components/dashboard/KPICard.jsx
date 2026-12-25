import { TrendingUp, TrendingDown, IndianRupee, Wallet, HandCoins, CreditCard, LineChart, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { inrCompact } from '../../utils/format';

const configs = {
  revenue: {
    icon: IndianRupee,
    gradient: 'from-emerald-500 to-emerald-600',
    bgGradient: 'from-emerald-50 to-emerald-100',
    borderColor: 'border-emerald-200',
    textColor: 'text-emerald-700',
    iconColor: 'text-emerald-600',
    trendUp: 'text-emerald-600',
    trendDown: 'text-red-500',
  },
  expenses: {
    icon: Wallet,
    gradient: 'from-red-500 to-red-600',
    bgGradient: 'from-red-50 to-red-100',
    borderColor: 'border-red-200',
    textColor: 'text-red-700',
    iconColor: 'text-red-600',
    trendUp: 'text-red-600',
    trendDown: 'text-emerald-600',
  },
  net: {
    icon: LineChart,
    gradient: 'from-blue-500 to-blue-600',
    bgGradient: 'from-blue-50 to-blue-100',
    borderColor: 'border-blue-200',
    textColor: 'text-blue-700',
    iconColor: 'text-blue-600',
    trendUp: 'text-blue-600',
    trendDown: 'text-red-500',
  },
  receivables: {
    icon: HandCoins,
    gradient: 'from-purple-500 to-purple-600',
    bgGradient: 'from-purple-50 to-purple-100',
    borderColor: 'border-purple-200',
    textColor: 'text-purple-700',
    iconColor: 'text-purple-600',
    trendUp: 'text-purple-600',
    trendDown: 'text-red-500',
  },
  payables: {
    icon: CreditCard,
    gradient: 'from-teal-500 to-teal-600',
    bgGradient: 'from-teal-50 to-teal-100',
    borderColor: 'border-teal-200',
    textColor: 'text-teal-700',
    iconColor: 'text-teal-600',
    trendUp: 'text-teal-600',
    trendDown: 'text-red-500',
  },
};

export default function KPICard({ type = 'revenue', title, value, change, status, sub }) {
  const config = configs[type] || configs.revenue;
  const { icon: Icon } = config;
  const isPositive = typeof change === 'string' && change.trim().startsWith('+');
  const isNegative = typeof change === 'string' && change.trim().startsWith('-');

  return (
    <div className={`relative overflow-hidden bg-gradient-to-br ${config.bgGradient} rounded-2xl border ${config.borderColor} p-5 hover:shadow-lg hover:shadow-${config.textColor.split('-')[1]}-500/10 transition-all duration-300 group`}>
      {/* Background decoration */}
      <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full bg-gradient-to-br ${config.gradient} opacity-10 group-hover:opacity-20 transition-opacity`} />
      <div className={`absolute -right-2 -bottom-2 w-16 h-16 rounded-full bg-gradient-to-br ${config.gradient} opacity-5 group-hover:opacity-10 transition-opacity`} />

      <div className="relative">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <p className={`text-[11px] font-bold ${config.textColor} uppercase tracking-wider mb-1`}>
              {title}
            </p>
            <p className="text-2xl font-bold text-app-text tracking-tight">
              {inrCompact(value)}
            </p>
          </div>
          <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${config.gradient} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
            <Icon size={20} className="text-white" />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {change && (
              <div className={`flex items-center gap-1 px-2 py-1 rounded-lg ${
                isPositive ? 'bg-emerald-100 text-emerald-700' :
                isNegative ? 'bg-red-100 text-red-700' :
                'bg-gray-100 text-gray-700'
              }`}>
                {isPositive ? (
                  <ArrowUpRight size={12} />
                ) : isNegative ? (
                  <ArrowDownRight size={12} />
                ) : (
                  <TrendingUp size={12} />
                )}
                <span className="text-[11px] font-bold">{change}</span>
              </div>
            )}
            {status && (
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                status === 'outstanding' ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-600'
              }`}>
                {status}
              </span>
            )}
          </div>
          {sub && (
            <span className="text-[10px] text-app-muted font-medium">{sub}</span>
          )}
        </div>
      </div>
    </div>
  );
}
