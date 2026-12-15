import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import Card from '../common/Card';
import { inrCompact } from '../../utils/format';

const colors = ['#16A34A', '#F97316', '#2563EB'];

export default function WorkingCapital({ data }) {
  const chartData = [
    { name: 'Working Capital', value: data.workingCapital },
    { name: 'Current Liabilities', value: data.currentLiabilities },
  ];
  return (
    <Card title="Working Capital Analysis">
      <div className="flex items-center gap-4">
        <div className="relative w-[130px] h-[130px] shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={chartData} dataKey="value" innerRadius={38} outerRadius={58} paddingAngle={3} strokeWidth={0}>
                {chartData.map((_, i) => <Cell key={i} fill={colors[i]} />)}
              </Pie>
              <Tooltip formatter={(v) => inrCompact(v)} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-[13px] font-bold text-app-text">{inrCompact(data.workingCapital)}</span>
            <span className="text-[9px] text-app-muted">Working Capital</span>
          </div>
        </div>
        <div className="flex-1 space-y-2.5 text-[13px]">
          {[
            ['Current Assets', inrCompact(data.currentAssets), 'text-app-text'],
            ['Current Liabilities', inrCompact(data.currentLiabilities), 'text-app-text'],
            ['Current Ratio', data.currentRatio?.toFixed(2), 'text-app-text'],
          ].map(([k, v, cls]) => (
            <div key={k} className="flex items-center justify-between">
              <span className="text-app-muted">{k}</span>
              <span className={`font-semibold ${cls}`}>{v}</span>
            </div>
          ))}
          <div className="flex items-center justify-between pt-1 border-t border-app-border/60">
            <span className="text-app-muted">Status</span>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${data.status === 'Good' ? 'bg-emerald-50 text-success-600' : 'bg-amber-50 text-amber-600'}`}>
              {data.status}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
