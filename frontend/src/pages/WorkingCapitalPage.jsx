import { useCallback, useEffect, useState } from 'react';
import MainLayout from '../components/layout/MainLayout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import WorkingCapital from '../components/dashboard/WorkingCapital';
import { workingCapital as wcApi } from '../services/data';
import { inr, inrCompact } from '../utils/format';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import {
  Wallet, Scale, PiggyBank, TrendingUp, AlertTriangle, CheckCircle2,
  SlidersHorizontal, Info, ArrowUpRight, ArrowDownRight,
} from 'lucide-react';
import { Spinner } from '../components/common/Feedback';

const tooltipStyle = {
  borderRadius: 12,
  border: '1px solid #e5eaf2',
  fontSize: 12,
  boxShadow: '0 8px 24px rgba(16,29,53,0.12)',
  padding: '8px 12px',
};
const inputCls = 'w-full px-3.5 py-2.5 text-sm border border-app-border rounded-xl outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 transition-all bg-app-bg/40';
const labelCls = 'block text-[11px] font-bold text-app-muted uppercase tracking-wider mb-1.5';

const STATUS_STYLE = {
  healthy: { gradient: 'from-emerald-600 to-teal-500', badge: 'bg-emerald-100 text-emerald-700', icon: CheckCircle2 },
  good: { gradient: 'from-emerald-600 to-teal-500', badge: 'bg-emerald-100 text-emerald-700', icon: CheckCircle2 },
  moderate: { gradient: 'from-amber-500 to-orange-500', badge: 'bg-amber-100 text-amber-700', icon: AlertTriangle },
  at_risk: { gradient: 'from-orange-500 to-red-500', badge: 'bg-orange-100 text-orange-700', icon: AlertTriangle },
  'at risk': { gradient: 'from-orange-500 to-red-500', badge: 'bg-orange-100 text-orange-700', icon: AlertTriangle },
  poor: { gradient: 'from-red-600 to-rose-500', badge: 'bg-red-100 text-red-700', icon: AlertTriangle },
};

function statusStyle(status) {
  const key = String(status || '').toLowerCase();
  return STATUS_STYLE[key] || STATUS_STYLE.moderate;
}

function RatioTile({ label, value, note, icon: Icon, gradient, ideal }) {
  return (
    <div className="relative overflow-hidden bg-white rounded-2xl border border-app-border/60 p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className={`absolute -right-3 -top-3 w-14 h-14 rounded-full bg-gradient-to-br ${gradient} opacity-10`} />
      <div className="flex items-start justify-between gap-2 relative">
        <div className="min-w-0">
          <p className="text-[10px] font-bold text-app-muted uppercase tracking-wider">{label}</p>
          <p className="text-xl font-bold text-app-text mt-1">{value}</p>
          {note && <p className="text-[10px] text-app-muted mt-1 font-medium">{note}</p>}
        </div>
        <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-md shrink-0`}>
          <Icon size={16} className="text-white" />
        </div>
      </div>
      {ideal && (
        <div className="mt-2.5 flex items-center gap-1.5">
          <div className="flex-1 h-1.5 rounded-full bg-app-bg overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-purple-500" style={{ width: ideal }} />
          </div>
          <span className="text-[9px] font-bold text-app-muted">{ideal}% of ideal</span>
        </div>
      )}
    </div>
  );
}

export default function WorkingCapitalPage() {
  const [wc, setWc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [f, setF] = useState({ current_assets: '', quick_assets: '', current_liabilities: '', inventory: '', short_term_debt: '', cash_reserve_target: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setWc(await wcApi.get());
      setError('');
    } catch (e) {
      setError(e.response?.data?.detail || 'Failed to load working capital.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const saveAdjustments = async () => {
    const body = Object.fromEntries(Object.entries(f).filter(([, v]) => v !== '').map(([k, v]) => [k, Number(v)]));
    try {
      setWc(await wcApi.adjust(body));
      setAdjustOpen(false);
    } catch (e) {
      alert(e.response?.data?.detail || 'Failed to save adjustments');
    }
  };

  const chartData = (wc?.trend || []).map(t => ({
    month: new Date(t.month + '-01').toLocaleDateString('en-IN', { month: 'short' }),
    'Working Capital': t.working_capital,
  }));

  const ratios = wc ? [
    { key: 'Current Ratio', value: wc.current_ratio != null ? wc.current_ratio.toFixed(2) : '—', note: 'Ideal: 1.5–2.0+', icon: Scale, gradient: 'from-blue-500 to-indigo-600', bar: wc.current_ratio != null ? Math.min(100, Math.round((wc.current_ratio / 2) * 100)) : 0 },
    { key: 'Quick Ratio', value: wc.quick_ratio != null ? wc.quick_ratio.toFixed(2) : '—', note: 'Ideal: 1.0+', icon: Wallet, gradient: 'from-teal-500 to-emerald-600', bar: wc.quick_ratio != null ? Math.min(100, Math.round(wc.quick_ratio * 100)) : 0 },
    { key: 'Est. Capital Required', value: inr(wc.estimated_capital_requirement), note: '≈ 1 month avg outflow', icon: TrendingUp, gradient: 'from-orange-500 to-amber-600', bar: null },
    { key: 'Suggested Cash Reserve', value: inr(wc.cash_reserve_target), note: '1.5× monthly expenses', icon: PiggyBank, gradient: 'from-purple-500 to-pink-600', bar: null },
  ] : [];

  const st = wc ? statusStyle(wc.status) : statusStyle('moderate');
  const StatusIcon = st.icon;
  const wcPositive = (wc?.working_capital ?? 0) >= 0;
  const latestTrend = chartData.length ? chartData[chartData.length - 1]?.['Working Capital'] : null;
  const prevTrend = chartData.length > 1 ? chartData[chartData.length - 2]?.['Working Capital'] : null;
  const trendDelta = latestTrend != null && prevTrend != null ? latestTrend - prevTrend : null;

  return (
    <MainLayout
      title="Working Capital"
      subtitle="Liquidity and capital requirement analysis"
      onVoiceCommandSuccess={load}
    >
      {loading ? <Spinner /> : error ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mb-4">
            <AlertTriangle size={28} className="text-red-500" />
          </div>
          <p className="text-sm font-semibold text-app-text">{error}</p>
          <button onClick={load} className="mt-4 px-4 py-2 text-sm font-semibold text-brand-600 bg-brand-50 rounded-xl hover:bg-brand-100 transition-colors">
            Try Again
          </button>
        </div>
      ) : wc && (
        <>
          {/* Position banner */}
          <div className={`relative overflow-hidden rounded-2xl mb-5 p-5 sm:p-6 bg-gradient-to-r ${st.gradient} shadow-lg`}>
            <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-white/10 blur-2xl" />
            <div className="absolute right-24 bottom-0 w-24 h-24 rounded-full bg-white/10 blur-xl" />
            <div className="relative flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <StatusIcon size={22} className="text-white" />
                </div>
                <div>
                  <p className="text-white/80 text-xs font-semibold uppercase tracking-wider">Working Capital Position</p>
                  <p className="text-2xl sm:text-3xl font-bold text-white">{inr(wc.working_capital)}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className={`px-4 py-1.5 rounded-full text-xs font-bold ${st.badge} shadow-sm`}>
                  {wc.status}
                </span>
                {trendDelta != null && (
                  <div className="flex items-center gap-1.5 text-white/90 text-xs font-semibold">
                    {trendDelta >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                    {inrCompact(Math.abs(trendDelta))} vs last month
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Main grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
            <WorkingCapital
              data={{
                workingCapital: wc.working_capital,
                currentAssets: wc.current_assets,
                currentLiabilities: wc.current_liabilities,
                currentRatio: wc.current_ratio,
                status: wc.status,
              }}
            />

            <Card
              title="Ratio Analysis"
              subtitle="Key liquidity metrics"
              className="lg:col-span-2 h-full"
              action={
                <button
                  onClick={() => setAdjustOpen(true)}
                  className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white rounded-xl bg-gradient-to-r from-brand-600 to-purple-600 hover:from-brand-700 hover:to-purple-700 shadow-md shadow-brand-500/25 transition-all"
                >
                  <SlidersHorizontal size={13} /> Adjust
                </button>
              }
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ratios.map(({ key, value, note, icon, gradient, bar }) => (
                  <RatioTile key={key} label={key} value={value} note={note} icon={icon} gradient={gradient} ideal={bar != null ? `${bar}%` : null} />
                ))}
              </div>
              <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-blue-50/70 border border-blue-100 px-4 py-3">
                <Info size={14} className="text-blue-600 mt-0.5 shrink-0" />
                <p className="text-[11px] text-blue-900 leading-relaxed">
                  Values marked as estimates are derived from your transactions. Use <span className="font-bold">Adjust</span> to override with actual figures like inventory, bank balances or short-term debt.
                </p>
              </div>
            </Card>
          </div>

          {/* Trend */}
          <Card
            title="Working Capital Trend"
            subtitle="Cumulative net cash flow proxy over time"
            className="mb-5"
            action={
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="text-[10px] text-app-muted font-semibold">Proxy</span>
              </div>
            }
          >
            {chartData.length ? (
              <ResponsiveContainer width="100%" height={270}>
                <LineChart data={chartData} margin={{ top: 5, right: 12, left: -14, bottom: 0 }}>
                  <defs>
                    <linearGradient id="wcGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#16A34A" stopOpacity={0.25} />
                      <stop offset="100%" stopColor="#16A34A" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eef2f8" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v / 100000).toFixed(1)}L`} width={52} />
                  <Tooltip formatter={(v) => inr(v)} contentStyle={tooltipStyle} />
                  <ReferenceLine y={0} stroke="#94a3b8" strokeDasharray="4 4" />
                  <Line type="monotone" dataKey="Working Capital" stroke="#16A34A" strokeWidth={2.5} dot={{ r: 3, fill: '#16A34A', strokeWidth: 0 }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center py-14 text-center">
                <div className="w-14 h-14 rounded-full bg-app-bg flex items-center justify-center mb-3">
                  <TrendingUp size={24} className="text-app-muted" />
                </div>
                <p className="text-sm font-semibold text-app-text">No trend data yet</p>
                <p className="text-xs text-app-muted mt-1">Add more months of transactions to see the trend</p>
              </div>
            )}
          </Card>

          {/* Notes */}
          {(wc.notes || []).length > 0 && (
            <Card title="Analysis Notes" subtitle="Automated observations">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {wc.notes.map((n, i) => (
                  <div key={i} className="flex items-start gap-2.5 p-3 rounded-xl bg-app-bg/50 border border-app-border/40 hover:bg-app-bg transition-colors">
                    <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${wcPositive ? 'bg-emerald-100' : 'bg-amber-100'}`}>
                      <Info size={12} className={wcPositive ? 'text-emerald-600' : 'text-amber-600'} />
                    </div>
                    <p className="text-[12px] text-app-text leading-relaxed">{n}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </>
      )}

      {/* Adjust modal */}
      <Modal open={adjustOpen} onClose={() => setAdjustOpen(false)} title="Working Capital Adjustments" width="max-w-lg">
        <p className="text-xs text-app-muted mb-5 leading-relaxed">
          Enter values that cannot be derived from transactions (e.g., inventory, bank balance, short-term debt). Leave blank to use estimates.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            ['Current Assets (₹)', 'current_assets'],
            ['Quick Assets (₹)', 'quick_assets'],
            ['Current Liabilities (₹)', 'current_liabilities'],
            ['Inventory (₹)', 'inventory'],
            ['Short-term Debt (₹)', 'short_term_debt'],
            ['Cash Reserve Target (₹)', 'cash_reserve_target'],
          ].map(([label, key]) => (
            <div key={key} className={key === 'current_liabilities' || key === 'cash_reserve_target' ? 'sm:col-span-1' : ''}>
              <label className={labelCls}>{label}</label>
              <input type="number" value={f[key]} onChange={set(key)} className={inputCls} />
            </div>
          ))}
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <Button variant="secondary" onClick={() => setAdjustOpen(false)}>Cancel</Button>
          <button
            onClick={saveAdjustments}
            className="px-5 py-2.5 text-sm font-bold text-white rounded-xl bg-gradient-to-r from-brand-600 to-purple-600 hover:from-brand-700 hover:to-purple-700 shadow-lg shadow-brand-500/25 transition-all"
          >
            Save & Recalculate
          </button>
        </div>
      </Modal>
    </MainLayout>
  );
}
