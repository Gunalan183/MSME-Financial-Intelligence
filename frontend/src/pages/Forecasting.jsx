import { useCallback, useEffect, useState } from 'react';
import MainLayout from '../components/layout/MainLayout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { ForecastChart } from '../components/dashboard/Charts';
import { forecast, dashboard } from '../services/data';
import { inrCompact, inr, fmtMonth } from '../utils/format';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Spinner } from '../components/common/Feedback';

const tooltipStyle = { borderRadius: 10, border: '1px solid #e5eaf2', fontSize: 12 };

export default function Forecasting() {
  const [horizon, setHorizon] = useState(3);
  const [fc, setFc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [training, setTraining] = useState(false);
  const [error, setError] = useState('');
  const [cashFlow, setCashFlow] = useState([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [f, cf] = await Promise.all([forecast.get().catch(() => null), dashboard.cashFlow().catch(() => ({ series: [] }))]);
      setFc(f);
      setCashFlow(cf.series || []);
      setError('');
    } catch (e) {
      setError(e.response?.data?.detail || 'Failed to load forecast.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const train = async () => {
    setTraining(true);
    try {
      const f = await forecast.train(horizon);
      setFc(f);
    } catch (e) {
      setError(e.response?.data?.detail || 'Training failed');
    } finally {
      setTraining(false);
    }
  };

  const metrics = fc?.metrics
    ? [
        ['Income MAE', inrCompact(fc.metrics.income?.model?.mae)],
        ['Income RMSE', inrCompact(fc.metrics.income?.model?.rmse)],
        ['Income MAPE', fc.metrics.income?.model?.mape != null ? `${fc.metrics.income.model.mape}%` : '—'],
        ['Expense MAE', inrCompact(fc.metrics.expenses?.model?.mae)],
        ['Expense RMSE', inrCompact(fc.metrics.expenses?.model?.rmse)],
        ['Expense MAPE', fc.metrics.expenses?.model?.mape != null ? `${fc.metrics.expenses.model.mape}%` : '—'],
      ]
    : [];

  const chartData = [
    ...(cashFlow || []).slice(-4).map(m => ({ month: fmtMonth(m.month), actual: m.balance ?? m.net })),
    ...(fc?.months || []).map((m, i) => ({ month: fmtMonth(m), predicted: fc.predicted_closing_balance?.[i] })),
  ];

  const netHistory = (cashFlow || []).map(m => ({ month: fmtMonth(m.month), 'Net Cash Flow': m.net }));

  return (
    <MainLayout title="Forecasting" subtitle="ML-predicted future cash flow">
      {loading ? <Spinner /> : (
        <>
          {error && <p className="text-sm text-danger-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-4">{error}</p>}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
            <Card title="Model Controls" className="lg:col-span-1">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-app-muted mb-1.5">Forecast Horizon</label>
                  <div className="flex gap-2">
                    {[1, 3, 6].map(h => (
                      <button key={h} onClick={() => setHorizon(h)}
                        className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${horizon === h ? 'bg-brand-600 text-white border-brand-600' : 'bg-white text-app-text border-app-border hover:border-brand-500'}`}>
                        {h} mo
                      </button>
                    ))}
                  </div>
                </div>
                <Button className="w-full" onClick={train} disabled={training}>
                  {training ? 'Training…' : fc?.status === 'ok' ? 'Retrain Model' : 'Train Model'}
                </Button>
                {fc?.status === 'ok' && (
                  <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-success-600 font-medium">
                    Random Forest trained · {fc.months?.length || 0}-month horizon
                  </div>
                )}
                {fc?.status === 'insufficient_data' && (
                  <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-700">
                    {fc.message}
                  </div>
                )}
                {metrics.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-app-muted mb-2">Model Evaluation (chronological holdout)</p>
                    <div className="grid grid-cols-3 gap-2">
                      {metrics.map(([k, v]) => (
                        <div key={k} className="bg-app-bg rounded-lg p-2.5 text-center border border-app-border/60">
                          <p className="text-[10px] text-app-muted">{k}</p>
                          <p className="text-sm font-bold text-app-text">{v}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Card>

            <Card title="Cash Flow Forecast" subtitle={fc?.status === 'ok' ? `Next ${horizon} month${horizon > 1 ? 's' : ''}` : 'Awaiting model'}
              className="lg:col-span-2"
              action={<span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-50 text-purple-600 border border-purple-200">AI PREDICTION</span>}>
              {fc?.status === 'ok' ? (
                <>
                  <div className="flex items-end justify-between mb-1">
                    <div>
                      <p className="text-2xl font-bold text-app-text">{inrCompact(fc.predicted_closing_balance?.[0] ?? 0)}</p>
                      <p className="text-xs text-app-muted mt-0.5">Expected Cash Balance Next Month</p>
                    </div>
                  </div>
                  <ForecastChart data={chartData} />
                </>
              ) : (
                <p className="text-[13px] text-app-muted py-16 text-center">
                  {fc?.message || 'No forecast yet. Train the model to generate predictions from your transaction history.'}
                </p>
              )}
            </Card>
          </div>

          {fc?.status === 'ok' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card title="Predicted vs Actual — Net Cash Flow">
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart data={netHistory} margin={{ top: 5, right: 8, left: -14, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eef2f8" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={inrCompact} width={52} />
                    <Tooltip formatter={(v) => inr(v)} contentStyle={tooltipStyle} />
                    <Legend wrapperStyle={{ fontSize: 12 }} iconType="circle" iconSize={8} />
                    <Line type="monotone" dataKey="Net Cash Flow" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </Card>
              <Card title="Forecast Summary">
                <div className="space-y-3 text-[13px]">
                  {[
                    ['Predicted income (next month)', inr(fc.predicted_income?.[0])],
                    ['Predicted expenses (next month)', inr(fc.predicted_expenses?.[0])],
                    ['Predicted net cash flow', inr(fc.predicted_net_cash_flow?.[0])],
                    ['Predicted closing balance', inr(fc.predicted_closing_balance?.[0])],
                  ].map(([k, v]) => (
                    <div key={k} className="flex items-center justify-between">
                      <span className="text-app-muted">{k}</span>
                      <span className="font-semibold text-app-text">{v}</span>
                    </div>
                  ))}
                  <p className="text-[11px] text-app-muted pt-2 border-t border-app-border/60 leading-relaxed">
                    Random Forest regressors trained per target (income & expenses) with lag, rolling-average and seasonal features; recursive multi-step forecast. Metrics measured on a chronological holdout.
                  </p>
                </div>
              </Card>
            </div>
          )}
        </>
      )}
    </MainLayout>
  );
}
