import { useCallback, useEffect, useState } from 'react';
import MainLayout from '../components/layout/MainLayout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import WorkingCapital from '../components/dashboard/WorkingCapital';
import { workingCapital as wcApi } from '../services/data';
import { inr } from '../utils/format';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Spinner } from '../components/common/Feedback';

const tooltipStyle = { borderRadius: 10, border: '1px solid #e5eaf2', fontSize: 12 };
const inputCls = 'w-full px-3 py-2 text-sm border border-app-border rounded-lg outline-none focus:border-brand-500';
const labelCls = 'block text-xs font-medium text-app-muted mb-1';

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
    'Net Cash Flow (proxy)': t.working_capital,
  }));

  const ratios = wc ? [
    ['Current Ratio', wc.current_ratio != null ? wc.current_ratio.toFixed(2) : '—', 'Ideal: 1.5–2.0+'],
    ['Quick Ratio', wc.quick_ratio != null ? wc.quick_ratio.toFixed(2) : '—', 'Ideal: 1.0+'],
    ['Working Capital', inr(wc.working_capital), wc.status],
    ['Est. Capital Requirement', inr(wc.estimated_capital_requirement), '≈ 1 month avg outflow'],
    ['Suggested Cash Reserve', inr(wc.cash_reserve_target), '1.5× monthly expenses'],
  ] : [];

  return (
    <MainLayout title="Working Capital" subtitle="Liquidity and capital requirement analysis">
      {loading ? <Spinner /> : error ? <p className="text-sm text-danger-500">{error}</p> : wc && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
            <WorkingCapital data={{
              workingCapital: wc.working_capital, currentAssets: wc.current_assets,
              currentLiabilities: wc.current_liabilities, currentRatio: wc.current_ratio,
              status: wc.status,
            }} />
            <Card title="Ratio Analysis" className="lg:col-span-2">
              <div className="grid grid-cols-2 gap-3">
                {ratios.map(([k, v, note]) => (
                  <div key={k} className="bg-app-bg rounded-xl border border-app-border/60 p-4">
                    <p className="text-[11px] font-medium text-app-muted uppercase tracking-wide">{k}</p>
                    <p className="text-lg font-bold text-app-text mt-1">{v}</p>
                    <p className="text-[10px] text-app-muted mt-1">{note}</p>
                  </div>
                ))}
              </div>
              <Button variant="secondary" size="sm" className="mt-4" onClick={() => setAdjustOpen(true)}>
                Adjust Assets / Liabilities
              </Button>
            </Card>
          </div>

          <Card title="Working Capital Trend" subtitle="Cumulative net cash flow proxy">
            {chartData.length ? (
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={chartData} margin={{ top: 5, right: 8, left: -14, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eef2f8" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v / 100000).toFixed(1)}L`} width={48} />
                  <Tooltip formatter={(v) => inr(v)} contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: 12 }} iconType="circle" iconSize={8} />
                  <Line type="monotone" dataKey="Net Cash Flow (proxy)" stroke="#16A34A" strokeWidth={2.5} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : <p className="text-sm text-app-muted text-center py-10">No trend data yet.</p>}
          </Card>

          <Card title="Notes" className="mt-4">
            <ul className="text-[13px] text-app-muted space-y-1.5 list-disc pl-5">
              {(wc.notes || []).map((n, i) => <li key={i}>{n}</li>)}
            </ul>
          </Card>
        </>
      )}

      {adjustOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-navy-950/50" onClick={() => setAdjustOpen(false)} />
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-xl p-6">
            <h3 className="text-base font-semibold mb-4">Working Capital Adjustments</h3>
            <p className="text-xs text-app-muted mb-4">Enter values that cannot be derived from transactions (e.g., inventory, bank balance, short-term debt). Leave blank to use estimates.</p>
            <div className="space-y-3">
              {[['Current Assets (₹)', 'current_assets'], ['Quick Assets (₹)', 'quick_assets'], ['Current Liabilities (₹)', 'current_liabilities'], ['Inventory (₹)', 'inventory'], ['Short-term Debt (₹)', 'short_term_debt'], ['Cash Reserve Target (₹)', 'cash_reserve_target']].map(([label, key]) => (
                <div key={key}>
                  <label className={labelCls}>{label}</label>
                  <input type="number" value={f[key]} onChange={set(key)} className={inputCls} />
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <Button variant="secondary" onClick={() => setAdjustOpen(false)}>Cancel</Button>
              <Button onClick={saveAdjustments}>Save & Recalculate</Button>
            </div>
          </div>
        </div>
      )}
    </MainLayout>
  );
}
