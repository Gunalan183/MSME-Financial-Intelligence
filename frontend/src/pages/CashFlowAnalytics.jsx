import { useCallback, useEffect, useState } from 'react';
import MainLayout from '../components/layout/MainLayout';
import Card from '../components/common/Card';
import { CashFlowChart } from '../components/dashboard/Charts';
import { dashboard } from '../services/data';
import { inrCompact, inr, fmtMonth } from '../utils/format';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';
import {
  IndianRupee, Wallet, TrendingUp, TrendingDown, PiggyBank,
  ArrowDownLeft, ArrowUpRight, Activity,
} from 'lucide-react';
import { Spinner } from '../components/common/Feedback';

const tooltipStyle = {
  borderRadius: 12,
  border: '1px solid #e5eaf2',
  fontSize: 12,
  boxShadow: '0 8px 24px rgba(16,29,53,0.12)',
  padding: '8px 12px',
};
const pieColors = ['#F97316', '#2563EB', '#7C3AED', '#14B8A6', '#EF4444', '#94A3B8', '#EAB308', '#EC4899'];

function StatCard({ icon: Icon, gradient, label, value, hint, positive }) {
  return (
    <div className="relative overflow-hidden bg-white rounded-2xl border border-app-border/60 p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className={`absolute -right-3 -top-3 w-16 h-16 rounded-full bg-gradient-to-br ${gradient} opacity-10`} />
      <div className="flex items-center gap-3 relative">
        <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg shrink-0`}>
          <Icon size={19} className="text-white" />
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-bold text-app-muted uppercase tracking-wider">{label}</p>
          <p className="text-lg font-bold text-app-text truncate">{value}</p>
          {hint && (
            <p className={`text-[10px] font-semibold mt-0.5 ${positive === true ? 'text-emerald-600' : positive === false ? 'text-red-500' : 'text-app-muted'}`}>
              {hint}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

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
  const totalExpense = cats.reduce((s, c) => s + Number(c.value || 0), 0);
  const pieData = cats.slice(0, 6).map((c, i) => ({ name: c.name, value: c.value, color: pieColors[i % pieColors.length] }));

  const netPositive = (ov?.net_cash_flow ?? 0) >= 0;

  const growth = ov ? [
    { label: 'Revenue Growth', value: ov.revenue_growth_pct != null ? `${ov.revenue_growth_pct >= 0 ? '+' : ''}${ov.revenue_growth_pct}%` : '—', positive: ov.revenue_growth_pct >= 0 },
    { label: 'Expense Growth', value: ov.expense_growth_pct != null ? `${ov.expense_growth_pct >= 0 ? '+' : ''}${ov.expense_growth_pct}%` : '—', positive: ov.expense_growth_pct < 0 },
    { label: 'Net Cash Flow', value: inr(ov.net_cash_flow), positive: netPositive },
  ] : [];

  return (
    <MainLayout
      title="Cash Flow Analytics"
      subtitle="Monthly inflows, outflows and trends"
      onVoiceCommandSuccess={load}
    >
      {loading ? <Spinner /> : error ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mb-4">
            <TrendingDown size={28} className="text-red-500" />
          </div>
          <p className="text-sm font-semibold text-app-text">{error}</p>
          <button onClick={load} className="mt-4 px-4 py-2 text-sm font-semibold text-brand-600 bg-brand-50 rounded-xl hover:bg-brand-100 transition-colors">
            Try Again
          </button>
        </div>
      ) : (
        <>
          {/* Cash position banner */}
          <div className={`relative overflow-hidden rounded-2xl mb-5 p-5 sm:p-6 bg-gradient-to-r ${netPositive ? 'from-emerald-600 via-emerald-500 to-teal-500' : 'from-red-600 via-orange-500 to-amber-500'} shadow-lg`}>
            <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-white/10 blur-2xl" />
            <div className="absolute right-20 bottom-0 w-24 h-24 rounded-full bg-white/10 blur-xl" />
            <div className="relative flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  {netPositive ? <TrendingUp size={22} className="text-white" /> : <TrendingDown size={22} className="text-white" />}
                </div>
                <div>
                  <p className="text-white/80 text-xs font-semibold uppercase tracking-wider">Net Cash Position</p>
                  <p className="text-2xl sm:text-3xl font-bold text-white">{inr(ov?.net_cash_flow)}</p>
                </div>
              </div>
              <div className="flex items-center gap-6 text-white">
                <div className="text-right">
                  <p className="text-[10px] font-semibold text-white/70 uppercase tracking-wider">In {chartData.length} months</p>
                  <p className="text-sm font-bold">{inr(ov?.total_revenue)}</p>
                </div>
                <div className="w-px h-8 bg-white/30" />
                <div className="text-right">
                  <p className="text-[10px] font-semibold text-white/70 uppercase tracking-wider">Out</p>
                  <p className="text-sm font-bold">{inr(ov?.total_expenses)}</p>
                </div>
                <div className="w-px h-8 bg-white/30" />
                <div className="text-right">
                  <p className="text-[10px] font-semibold text-white/70 uppercase tracking-wider">Balance</p>
                  <p className="text-sm font-bold">{inr(ov?.closing_balance)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Stat cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
            <StatCard icon={IndianRupee} gradient="from-emerald-500 to-emerald-600" label="Total Revenue" value={inr(ov?.total_revenue)}
              hint={ov?.revenue_growth_pct != null ? `${ov.revenue_growth_pct >= 0 ? '↑' : '↓'} ${Math.abs(ov.revenue_growth_pct)}% vs last period` : undefined}
              positive={ov?.revenue_growth_pct >= 0} />
            <StatCard icon={Wallet} gradient="from-red-500 to-red-600" label="Total Expenses" value={inr(ov?.total_expenses)}
              hint={ov?.expense_growth_pct != null ? `${ov.expense_growth_pct >= 0 ? '↑' : '↓'} ${Math.abs(ov.expense_growth_pct)}% vs last period` : undefined}
              positive={ov?.expense_growth_pct < 0} />
            <StatCard icon={PiggyBank} gradient={netPositive ? 'from-blue-500 to-indigo-600' : 'from-orange-500 to-red-500'} label="Net Cash Flow" value={inr(ov?.net_cash_flow)}
              hint={netPositive ? 'Positive position' : 'Negative position'} positive={netPositive} />
            <StatCard icon={Activity} gradient="from-purple-500 to-pink-600" label="Closing Balance" value={inr(ov?.closing_balance)}
              hint="Current cash on hand" />
          </div>

          {/* Main charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
            <Card
              title="Cash Flow Trend"
              subtitle="Income, expenses & balance over time"
              className="lg:col-span-2 h-full"
              action={
                <div className="flex items-center gap-3">
                  {[['bg-emerald-500', 'Income'], ['bg-orange-500', 'Expenses'], ['bg-blue-500', 'Balance']].map(([dot, label]) => (
                    <div key={label} className="flex items-center gap-1.5">
                      <div className={`w-2.5 h-2.5 rounded-full ${dot}`} />
                      <span className="text-[10px] text-app-muted font-semibold">{label}</span>
                    </div>
                  ))}
                </div>
              }
            >
              {chartData.length ? <CashFlowChart data={chartData} /> : (
                <div className="flex flex-col items-center justify-center py-14 text-center">
                  <div className="w-14 h-14 rounded-full bg-app-bg flex items-center justify-center mb-3">
                    <Activity size={24} className="text-app-muted" />
                  </div>
                  <p className="text-sm font-semibold text-app-text">No cash flow data</p>
                  <p className="text-xs text-app-muted mt-1">Add transactions to see trends</p>
                </div>
              )}
            </Card>

            {/* Period comparison */}
            <Card title="Period Comparison" subtitle="Growth & momentum" className="h-full">
              <div className="space-y-2.5">
                {growth.map(({ label, value, positive }) => (
                  <div key={label} className="flex items-center justify-between p-3 rounded-xl bg-app-bg/50 hover:bg-app-bg transition-colors">
                    <span className="text-[12px] font-medium text-app-muted">{label}</span>
                    <span className={`text-[13px] font-bold flex items-center gap-1 ${positive ? 'text-emerald-600' : 'text-red-500'}`}>
                      {positive ? <ArrowDownLeft size={13} /> : <ArrowUpRight size={13} />}
                      {value}
                    </span>
                  </div>
                ))}
                <div className="pt-3 mt-2 border-t border-app-border/60 text-[11px] text-app-muted leading-relaxed">
                  Growth = (Current − Previous) / Previous × 100 on complete months. Cash received is tracked separately from invoiced revenue.
                </div>
              </div>
            </Card>
          </div>

          {/* Secondary charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
            <Card
              title="Income vs Expenses"
              subtitle="Monthly inflow vs outflow"
              action={
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-sm bg-emerald-500" /><span className="text-[10px] text-app-muted font-semibold">Income</span></div>
                  <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-sm bg-orange-500" /><span className="text-[10px] text-app-muted font-semibold">Expenses</span></div>
                </div>
              }
            >
              {incomeVsExpense.length ? (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={incomeVsExpense} margin={{ top: 5, right: 8, left: -14, bottom: 0 }} barGap={3}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eef2f8" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={inrCompact} width={52} />
                    <Tooltip formatter={(v) => inr(v)} contentStyle={tooltipStyle} cursor={{ fill: 'rgba(37,99,235,0.05)' }} />
                    <Bar dataKey="Income" fill="#16A34A" radius={[5, 5, 0, 0]} maxBarSize={26} />
                    <Bar dataKey="Expenses" fill="#F97316" radius={[5, 5, 0, 0]} maxBarSize={26} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <p className="text-sm text-app-muted text-center py-14">No data yet.</p>}
            </Card>

            {/* Expense breakdown */}
            <Card title="Expense Breakdown" subtitle="Top categories by spend">
              {pieData.length ? (
                <div className="flex flex-col sm:flex-row items-center gap-5">
                  <div className="relative w-[170px] h-[170px] shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={52} outerRadius={78} paddingAngle={3} strokeWidth={0}>
                          {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                        </Pie>
                        <Tooltip formatter={(v) => inr(v)} contentStyle={tooltipStyle} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-sm font-bold text-app-text">{inrCompact(totalExpense)}</span>
                      <span className="text-[9px] text-app-muted font-medium">Total Spend</span>
                    </div>
                  </div>
                  <div className="flex-1 w-full space-y-1.5 min-w-0">
                    {cats.slice(0, 6).map((c, i) => {
                      const pct = totalExpense ? Math.round((Number(c.value) / totalExpense) * 100) : 0;
                      return (
                        <div key={c.name} className="flex items-center gap-2.5">
                          <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: pieColors[i % pieColors.length] }} />
                          <span className="text-[11px] font-medium text-app-text truncate flex-1">{c.name}</span>
                          <div className="w-16 h-1.5 rounded-full bg-app-bg overflow-hidden shrink-0">
                            <div className="h-full rounded-full" style={{ width: `${pct}%`, background: pieColors[i % pieColors.length] }} />
                          </div>
                          <span className="text-[10px] font-bold text-app-muted w-8 text-right shrink-0">{pct}%</span>
                          <span className="text-[11px] font-bold text-app-text w-16 text-right shrink-0">{inrCompact(c.value)}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : <p className="text-sm text-app-muted text-center py-14">No expense data yet.</p>}
            </Card>
          </div>

          {/* Monthly breakdown table */}
          <Card
            title="Monthly Breakdown"
            subtitle="Detailed month-by-month cash movement"
          >
            <div className="overflow-x-auto -mx-6 px-6">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="text-left text-[10px] uppercase tracking-widest text-app-muted/80 border-b border-app-border bg-app-bg/40">
                    <th className="pb-3 font-bold pl-3">Month</th>
                    <th className="pb-3 font-bold text-right">Income</th>
                    <th className="pb-3 font-bold text-right">Expenses</th>
                    <th className="pb-3 font-bold text-right">Net Flow</th>
                    <th className="pb-3 font-bold text-right pr-3">Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {[...cf].reverse().map((m, i) => {
                    const net = m.net ?? (m.income - m.expenses);
                    const bal = m.balance ?? net;
                    return (
                      <tr key={m.month || i} className="border-b border-app-border/40 last:border-0 hover:bg-brand-50/40 transition-colors">
                        <td className="py-3 pl-3">
                          <div className="flex items-center gap-2.5">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${i === 0 ? 'bg-gradient-to-br from-brand-600 to-purple-600' : 'bg-app-bg'}`}>
                              <span className={`text-[10px] font-bold ${i === 0 ? 'text-white' : 'text-app-muted'}`}>
                                {fmtMonth(m.month)?.slice(0, 3)}
                              </span>
                            </div>
                            <span className="font-semibold text-app-text">{fmtMonth(m.month)}</span>
                            {i === 0 && <span className="text-[9px] font-bold text-brand-600 bg-brand-50 px-1.5 py-0.5 rounded-full">LATEST</span>}
                          </div>
                        </td>
                        <td className="py-3 text-right font-semibold text-emerald-600">{inr(m.income)}</td>
                        <td className="py-3 text-right font-semibold text-red-500">{inr(m.expenses)}</td>
                        <td className={`py-3 text-right font-bold ${net >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                          {net >= 0 ? '+' : ''}{inr(net)}
                        </td>
                        <td className="py-3 text-right font-bold text-app-text pr-3">{inr(bal)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </MainLayout>
  );
}
