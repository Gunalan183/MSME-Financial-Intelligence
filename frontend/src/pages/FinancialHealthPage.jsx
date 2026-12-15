import { useCallback, useEffect, useState } from 'react';
import MainLayout from '../components/layout/MainLayout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import FinancialHealth from '../components/dashboard/FinancialHealth';
import { health as healthApi } from '../services/data';
import { CheckCircle2, AlertTriangle } from 'lucide-react';
import { Spinner } from '../components/common/Feedback';

const methodology = [
  ['liquidity', 'Liquidity', '25%', 'Current ratio, cash balance vs monthly outflows'],
  ['profitability', 'Profitability', '25%', 'Net margin trend, revenue vs expense growth'],
  ['cash_flow_stability', 'Cash Flow Stability', '20%', 'Variance of monthly net cash flow'],
  ['receivables_management', 'Receivables Management', '15%', 'Overdue invoice ratio, DSO'],
  ['debt_payment_management', 'Debt & Payment Mgmt', '15%', 'Payables coverage by cash'],
];

const statusLabel = { good: 'Good', moderate: 'Moderate', warning: 'Needs Attention', bad: 'Poor' };

export default function FinancialHealthPage() {
  const [hc, setHc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setHc(await healthApi.get());
      setError('');
    } catch (e) {
      setError(e.response?.data?.detail || 'Failed to load health score.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const calculate = async () => {
    setCalculating(true);
    try {
      setHc(await healthApi.calculate({}));
    } catch (e) {
      setError(e.response?.data?.detail || 'Calculation failed');
    } finally {
      setCalculating(false);
    }
  };

  const gaugeData = hc && hc.status === 'complete' && hc.score != null
    ? {
        score: Math.round(hc.score), status: hc.classification,
        indicators: Object.entries(hc.components || {}).map(([k, v]) => {
          const s = v.score ?? 0;
          const st = s >= 75 ? 'good' : s >= 50 ? 'moderate' : s >= 30 ? 'warning' : 'bad';
          return { name: methodology.find(m => m[0] === k)?.[1] || k, status: st, label: statusLabel[st] };
        }),
        recommendation: 'See component breakdown below for improvement areas.',
      }
    : { score: 0, status: 'Not calculated', indicators: [], recommendation: 'Click "Calculate Score" to assess your financial health.' };

  const ranges = [['80–100', 'Healthy', 'text-success-600'], ['60–79', 'Moderate', 'text-brand-600'], ['40–59', 'Needs Improvement', 'text-orange-500'], ['0–39', 'High Risk', 'text-danger-500']];

  return (
    <MainLayout title="Financial Health" subtitle="Weighted assessment of business financial position">
      {loading ? <Spinner /> : (
        <>
          {error && <p className="text-sm text-danger-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-4">{error}</p>}
          <div className="flex justify-end mb-4">
            <Button size="sm" onClick={calculate} disabled={calculating}>{calculating ? 'Calculating…' : 'Recalculate Score'}</Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
            <FinancialHealth data={gaugeData} />
            <Card title="Score Breakdown" className="lg:col-span-2">
              {hc?.status === 'complete' ? (
                <div className="space-y-3">
                  {Object.entries(hc.components || {}).map(([k, v]) => {
                    const name = methodology.find(m => m[0] === k)?.[1] || k;
                    if (v?.score == null) {
                      return (
                        <div key={k} className="flex items-center gap-4">
                          <div className="w-44 shrink-0">
                            <p className="text-[13px] font-medium text-app-text">{name}</p>
                            <p className="text-[10px] text-app-muted">Weight {Math.round((v?.weight || 0) * 100)}%</p>
                          </div>
                          <div className="flex-1 h-2.5 bg-app-bg rounded-full border border-app-border/60" />
                          <span className="w-10 text-right text-sm font-bold text-app-muted">—</span>
                          <span className="w-28 text-right text-[11px] text-app-muted">insufficient data</span>
                        </div>
                      );
                    }
                    const s = v.score;
                    const st = s >= 75 ? 'good' : s >= 50 ? 'moderate' : 'warning';
                    return (
                      <div key={k} className="flex items-center gap-4">
                        <div className="w-44 shrink-0">
                          <p className="text-[13px] font-medium text-app-text">{name}</p>
                          <p className="text-[10px] text-app-muted">Weight {Math.round((v.weight || 0) * 100)}%</p>
                        </div>
                        <div className="flex-1 h-2.5 bg-app-bg rounded-full overflow-hidden border border-app-border/60">
                          <div className={`h-full rounded-full ${st === 'good' ? 'bg-success-600' : st === 'moderate' ? 'bg-brand-600' : 'bg-orange-500'}`} style={{ width: `${s}%` }} />
                        </div>
                        <span className="w-10 text-right text-sm font-bold text-app-text">{Math.round(s)}</span>
                        <span className="w-28 text-right text-[11px] text-app-muted">{v.detail || ''}</span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-app-muted py-10 text-center">
                  {hc?.status === 'incomplete'
                    ? `Assessment incomplete — missing: ${(hc?.components && Object.values(hc.components).some(c => c.score == null)) ? 'some inputs' : 'data'}. Add transactions and receivables/payables, then recalculate.`
                    : 'No score calculated yet.'}
                </p>
              )}
              <p className="text-[11px] text-app-muted mt-4 pt-3 border-t border-app-border/60">
                Overall score = weighted average of sub-scores. Internal business indicator, not a certified credit rating.
              </p>
            </Card>
          </div>

          <Card title="Scoring Methodology">
            <div className="overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="text-left text-[11px] uppercase tracking-wide text-app-muted border-b border-app-border">
                    <th className="pb-2.5 font-medium">Component</th><th className="pb-2.5 font-medium">Weight</th><th className="pb-2.5 font-medium">Inputs</th>
                  </tr>
                </thead>
                <tbody>
                  {methodology.map(([key, name, weight, inputs]) => (
                    <tr key={key} className="border-b border-app-border/50 last:border-0">
                      <td className="py-2.5 font-medium text-app-text flex items-center gap-2">
                        {key === 'receivables_management' ? <AlertTriangle size={14} className="text-orange-500" /> : <CheckCircle2 size={14} className="text-success-600" />}
                        {name}
                      </td>
                      <td className="py-2.5 text-app-muted">{weight}</td>
                      <td className="py-2.5 text-app-muted">{inputs}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 grid grid-cols-4 gap-2 text-center">
              {ranges.map(([range, label, cls]) => (
                <div key={range} className="bg-app-bg rounded-lg border border-app-border/60 p-3">
                  <p className={`text-sm font-bold ${cls}`}>{range}</p>
                  <p className="text-[10px] text-app-muted mt-0.5">{label}</p>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}
    </MainLayout>
  );
}
