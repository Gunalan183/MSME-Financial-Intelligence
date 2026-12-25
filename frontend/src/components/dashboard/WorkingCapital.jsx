import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import Card from '../common/Card';
import { inrCompact } from '../../utils/format';
import { Wallet, TrendingUp, AlertCircle } from 'lucide-react';

const colors = ['#16A34A', '#F97316', '#2563EB'];

const statusConfig = {
  Good: { color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200' },
  Moderate: { color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200' },
  Poor: { color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200' },
};

export default function WorkingCapital({ data }) {
  // Pie charts can't render negatives — clamp to 0 for the segments only
  const wcValue = Math.max(0, Number(data.workingCapital) || 0);
  const liabValue = Math.max(0, Number(data.currentLiabilities) || 0);
  const chartData = [
    { name: 'Working Capital', value: wcValue },
    { name: 'Current Liabilities', value: liabValue },
  ].filter(d => d.value > 0);
  if (chartData.length === 0) chartData.push({ name: 'No data', value: 1 });

  const statusStyle = statusConfig[data.status] || statusConfig.Moderate;

  return (
    <Card
      title="Working Capital"
      subtitle="Liquidity & capital analysis"
      className="h-full"
      action={
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
          <Wallet size={16} className="text-white" />
        </div>
      }
    >
      <div className="flex items-center gap-6">
        {/* Chart */}
        <div className="relative w-[120px] h-[120px] shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                innerRadius={38}
                outerRadius={55}
                paddingAngle={4}
                strokeWidth={0}
              >
                {chartData.map((entry, i) => (
                  <Cell key={i} fill={entry.name === 'No data' ? '#e2e8f0' : colors[i]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(v) => inrCompact(v)}
                contentStyle={{
                  fontSize: 12,
                  borderRadius: 8,
                  border: '1px solid #e5eaf2',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-2 text-center">
            <span className={`text-sm font-bold leading-tight break-all ${Number(data.workingCapital) < 0 ? 'text-red-600' : 'text-app-text'}`}>
              {inrCompact(data.workingCapital)}
            </span>
            <span className="text-[9px] text-app-muted font-medium leading-tight mt-0.5">Working Capital</span>
          </div>
        </div>

        {/* Stats */}
        <div className="flex-1 space-y-2">
          {[
            { label: 'Current Assets', value: inrCompact(data.currentAssets), icon: TrendingUp, color: 'text-emerald-600' },
            { label: 'Current Liabilities', value: inrCompact(data.currentLiabilities), icon: AlertCircle, color: 'text-orange-500' },
            { label: 'Current Ratio', value: data.currentRatio?.toFixed(2), icon: Wallet, color: 'text-blue-600' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="flex items-center justify-between px-2 py-1.5 rounded-lg bg-app-bg/50">
              <div className="flex items-center gap-1.5">
                <Icon size={12} className={color} />
                <span className="text-[11px] font-medium text-app-muted">{label}</span>
              </div>
              <span className="text-[12px] font-bold text-app-text">{value}</span>
            </div>
          ))}

          {/* Status Badge */}
          <div className={`flex items-center justify-between px-2 py-1.5 rounded-lg ${statusStyle.bg} border ${statusStyle.border}`}>
            <span className="text-[11px] font-medium text-app-muted">Status</span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusStyle.color} ${statusStyle.bg}`}>
              {data.status}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
