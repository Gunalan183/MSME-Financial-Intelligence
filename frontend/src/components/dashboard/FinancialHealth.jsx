import { CheckCircle2, AlertTriangle, XCircle, MinusCircle } from 'lucide-react';
import Card from '../common/Card';

function Gauge({ score, status }) {
  const radius = 56;
  const circ = Math.PI * radius;
  const pct = Math.min(Math.max(score, 0), 100) / 100;
  const color = score >= 80 ? '#16A34A' : score >= 60 ? '#2563EB' : score >= 40 ? '#F97316' : '#EF4444';
  return (
    <div className="flex flex-col items-center">
      <svg width="140" height="80" viewBox="0 0 140 80">
        <path d="M 14 72 A 56 56 0 0 1 126 72" fill="none" stroke="#eef2f8" strokeWidth="12" strokeLinecap="round" />
        <path
          d="M 14 72 A 56 56 0 0 1 126 72" fill="none" stroke={color} strokeWidth="12"
          strokeLinecap="round" strokeDasharray={`${circ * pct} ${circ}`}
        />
        <text x="70" y="62" textAnchor="middle" fontSize="22" fontWeight="700" fill="#111827">{score}</text>
        <text x="70" y="76" textAnchor="middle" fontSize="9" fill="#64748b">/ 100</text>
      </svg>
      <span className="text-xs font-semibold mt-1" style={{ color }}>{status}</span>
    </div>
  );
}

const iconFor = {
  good: <CheckCircle2 size={15} className="text-success-600" />,
  moderate: <AlertTriangle size={15} className="text-amber-500" />,
  warning: <AlertTriangle size={15} className="text-orange-500" />,
  bad: <XCircle size={15} className="text-danger-500" />,
  na: <MinusCircle size={15} className="text-slate-400" />,
};

export default function FinancialHealth({ data }) {
  const { score, status, indicators, recommendation } = data;
  return (
    <Card title="Financial Health Score">
      <div className="flex flex-col items-center">
        <Gauge score={score} status={status} />
        <div className="w-full mt-4 space-y-2.5">
          {indicators.map((i) => (
            <div key={i.name} className="flex items-center justify-between text-[13px]">
              <span className="text-app-muted flex items-center gap-2">
                {iconFor[i.status]} {i.name}
              </span>
              <span className="font-medium text-app-text">{i.label}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 w-full rounded-lg bg-blue-50 border border-blue-100 px-3 py-2.5 text-xs text-brand-700 leading-relaxed">
          {recommendation}
        </div>
      </div>
    </Card>
  );
}
