import { CheckCircle2, AlertTriangle, XCircle, MinusCircle, Heart, TrendingUp } from 'lucide-react';
import Card from '../common/Card';

function Gauge({ score, status }) {
  const radius = 56;
  const circ = Math.PI * radius;
  const pct = Math.min(Math.max(score, 0), 100) / 100;
  const color = score >= 80 ? '#16A34A' : score >= 60 ? '#2563EB' : score >= 40 ? '#F97316' : '#EF4444';
  const colorClass = score >= 80 ? 'text-emerald-600' : score >= 60 ? 'text-blue-600' : score >= 40 ? 'text-orange-500' : 'text-red-500';

  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        <svg width="160" height="90" viewBox="0 0 140 80">
          {/* Background arc */}
          <path
            d="M 14 72 A 56 56 0 0 1 126 72"
            fill="none"
            stroke="#f1f5f9"
            strokeWidth="14"
            strokeLinecap="round"
          />
          {/* Progress arc */}
          <path
            d="M 14 72 A 56 56 0 0 1 126 72"
            fill="none"
            stroke={color}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={`${circ * pct} ${circ}`}
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-2">
          <span className={`text-3xl font-bold ${colorClass}`}>{score}</span>
          <span className="text-[10px] text-app-muted font-medium">/ 100</span>
        </div>
      </div>
      <div className={`mt-2 px-3 py-1 rounded-full text-xs font-bold ${colorClass} bg-opacity-10`}>
        {status}
      </div>
    </div>
  );
}

const statusConfig = {
  good: { icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  moderate: { icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-50' },
  warning: { icon: AlertTriangle, color: 'text-orange-500', bg: 'bg-orange-50' },
  bad: { icon: XCircle, color: 'text-red-500', bg: 'bg-red-50' },
  na: { icon: MinusCircle, color: 'text-slate-400', bg: 'bg-slate-50' },
};

export default function FinancialHealth({ data }) {
  const { score, status, indicators, recommendation } = data;

  return (
    <Card
      title="Financial Health"
      subtitle="Overall business health score"
      className="h-full"
      action={
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
          <Heart size={16} className="text-white" />
        </div>
      }
    >
      <div className="flex flex-col items-center">
        <Gauge score={score} status={status} />

        {/* Health Indicators */}
        <div className="w-full mt-6 space-y-3">
          {indicators.map((indicator, idx) => {
            const config = statusConfig[indicator.status] || statusConfig.na;
            const Icon = config.icon;
            return (
              <div
                key={indicator.name}
                className="flex items-center justify-between p-2.5 rounded-lg bg-app-bg/50 hover:bg-app-bg transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <div className={`w-7 h-7 rounded-lg ${config.bg} flex items-center justify-center`}>
                    <Icon size={14} className={config.color} />
                  </div>
                  <span className="text-[13px] font-medium text-app-text">{indicator.name}</span>
                </div>
                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${config.bg} ${config.color}`}>
                  {indicator.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Recommendation */}
        {recommendation && (
          <div className="mt-4 w-full rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 px-4 py-3">
            <div className="flex items-start gap-2.5">
              <TrendingUp size={16} className="text-blue-600 mt-0.5 flex-shrink-0" />
              <p className="text-[12px] text-blue-900 leading-relaxed font-medium">
                {recommendation}
              </p>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
