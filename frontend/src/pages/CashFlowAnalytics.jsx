import { useCallback, useEffect, useState } from 'react';
import MainLayout from '../components/layout/MainLayout';
import Card from '../components/common/Card';
import { CashFlowChart } from '../components/dashboard/Charts';
import { dashboard } from '../services/data';
import { inrCompact, inr, fmtMonth } from '../utils/format';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Spinner } from '../components/common/Feedback';

const tooltipStyle = { borderRadius: 10, border: '1px solid #e5eaf2', fontSize: 12 };
const pieColors = ['#F97316', '#2563EB', '#7C3AED', '#14B8A6', '#EF4444', '#94A3B8'];

export default function CashFlowAnalytics() {
  const [cf, setCf] = useState([]);
  const [cats, setCats] = useState([]);
  const [ov, setOv] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [c, e, o] = await Promise.all([dashboard.cashFlow(), dashboard.expenses(), dashboard.overview()]);
      setCf(c.series || []);
      setCats(e.categories || []);
      setOv(o);
      setError('');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load analytics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const chartData = cf.map(m => ({ month: fmtMonth(m.month), income: m.income, expenses: m.expenses, balance: m.balance ?? m.net }));
  const incomeVsExpense = cf.map(m => ({ month: fmtMonth(m.month), Income: m.income, Expenses: m.expenses }));
  const pieData = cats.map((c, i) => ({ name: c.name, value: c.value, color: pieColors[i % pieColors.length] }));

  const growth = ov ? [
    ['Revenue Growth', ov.revenue_growth_pct != null ? `${ov.revenue_growth_pct >= 0 ? '+' : ''}${ov.revenue_growth_pct}%` : '—', ov.revenue_growth_pct >= 0 ? 'text-success-600' : 'text-danger-500'],
    ['Expense Growth', ov.expense_growth_pct != null ? `${ov.expense_growth_pct >= 0 ? '+' : ''}${ov.expense_growth_pct}%` : '—', ov.expense_growth_pct >= 0 ? 'text-danger-500' : 'text-success-600'],
    ['Net Cash Flow', inr(ov.net_cash_flow), ov.net_cash_flow >= 0 ? 'text-success-600' : 'text-danger-500'],
  ] : [];

  return (
    <MainLayout title="Cash Flow Analytics" subtitle="Monthly inflows, outflows and trends">
      {loading ? <Spinner /> : error ? <p className="text-sm text-danger-500">{error}</p> : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            {[
              ['Total Revenue', inr(ov?.total_revenue)],
              ['Total Expenses', inr(ov?.total_expenses)],
              ['Net Cash Flow', inr(ov?.net_cash_flow)],
              ['Closing Balance', inr(ov?.closing_balance)],
            ].map(([label, value]) => (
              <div key={label} className="bg-white rounded-2xl border border-app-border p-4">
                <p className="text-[11px] font-medium text-app-muted uppercase tracking-wide">{label}</p>
                <p className="text-xl font-bold text-app-text mt-1">{value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
            <Card title="Cash Flow Trend" subtitle="Income, expenses & balance" className="lg:col-span-2">
              {chartData.length ? <CashFlowChart data={chartData} /> : <p className="text-sm text-app-muted text-center py-10">No data yet.</p>}
            </Card>
            <Card title="Period Comparison">
              <div className="space-y-3">
                {growth.map(([label, value, cls]) => (
                  <div key={label} className="flex items-center justify-between">
                    <span className="text-[13px] text-app-muted">{label}</span>
                    <span className={`text-sm font-bold ${cls}`}>{value}</span>
                  </div>
                ))}
                <div className="pt-3 border-t border-app-border/60 text-[12px] text-app-muted leading-relaxed">
                  Revenue Growth = (Current − Previous) / Previous × 100, computed on complete months. Cash received is tracked separately from invoiced revenue.
                </div>
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card title="Income vs Expenses" subtitle="Monthly comparison">
              {incomeVsExpense.length ? (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={incomeVsExpense} margin={{ top: 5, right: 8, left: -14, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eef2f8" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={inrCompact} width={52} />
                    <Tooltip formatter={(v) => inr(v)} contentStyle={tooltipStyle} />
                    <Legend wrapperStyle={{ fontSize: 12 }} iconType="circle" iconSize={8} />
                    <Bar dataKey="Income" fill="#16A34A" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Expenses" fill="#F97316" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <p className="text-sm text-app-muted text-center py-10">No data yet.</p>}
            </Card>
            <Card title="Category-wise Expenses" subtitle="Top categories by spend">
              {pieData.length ? (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85} paddingAngle={3} strokeWidth={0}>
                      {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                    <Tooltip formatter={(v) => inr(v)} contentStyle={tooltipStyle} />
                    <Legend wrapperStyle={{ fontSize: 11 }} iconSize={8} />
                  </PieChart>
                </ResponsiveContainer>
              ) : <p className="text-sm text-app-muted text-center py-10">No expense data yet.</p>}
            </Card>
          </div>
        </>
      )}
    </MainLayout>
  );
}
