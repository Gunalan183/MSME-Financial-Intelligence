import { useCallback, useEffect, useState } from 'react';
import MainLayout from '../components/layout/MainLayout';
import Card from '../components/common/Card';
import { ForecastChart } from '../components/dashboard/Charts';
import { forecast, dashboard } from '../services/data';
import { inrCompact, inr, fmtMonth } from '../utils/format';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import {
  Brain, Sparkles, Play, RefreshCw, Scale, CalendarClock,
  AlertTriangle, CheckCircle2, IndianRupee, Wallet,
} from 'lucide-react';
import { Spinner } from '../components/common/Feedback';

const tooltipStyle = {
  borderRadius: 12,
  border: '1px solid #e5eaf2',
  fontSize: 12,
  boxShadow: '0 8px 24px rgba(16,29,53,0.12)',
  padding: '8px 12px',
};

function MetricTile({ label, value, accent }) {
  return (
    <div className="bg-app-bg/60 border border-app-border/50 rounded-xl p-3 text-center hover:border-brand-300 transition-colors">
      <p className="text-[10px] font-bold text-app-muted uppercase tracking-wider">{label}</p>
      <p className={`text-sm font-bold mt-1 ${accent || 'text-app-text'}`}>{value}</p>
    </div>
  );
}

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

  const hasForecast = fc?.status === 'ok';
  const insufficient = fc?.status === 'insufficient_data';

  const metrics = fc?.metrics
    ? [
        { label: 'Income MAE', value: inrCompact(fc.metrics.income?.model?.mae) },
        { label: 'Income RMSE', value: inrCompact(fc.metrics.income?.model?.rmse) },
        { label: 'Income MAPE', value: fc.metrics.income?.model?.mape != null ? `${fc.metrics.income.model.mape}%` : '—' },
        { label: 'Expense MAE', value: inrCompact(fc.metrics.expenses?.model?.mae) },
        { label: 'Expense RMSE', value: inrCompact(fc.metrics.expenses?.model?.rmse) },
        { label: 'Expense MAPE', value: fc.metrics.expenses?.model?.mape != null ? `${fc.metrics.expenses.model.mape}%` : '—' },
      ]
    : [];

  const chartData = [
    ...(cashFlow || []).slice(-4).map(m => ({ month: fmtMonth(m.month), actual: m.balance ?? m.net })),
    ...(fc?.months || []).map((m, i) => ({ month: fmtMonth(m), predicted: fc.predicted_closing_balance?.[i] })),
  ];

  const netHistory = (cashFlow || []).map(m => ({ month: fmtMonth(m.month), 'Net Cash Flow': m.net }));

  const predictedNet = fc?.predicted_net_cash_flow?.[0];
  const netPositive = (predictedNet ?? 0) >= 0;

  const summaryCards = hasForecast ? [
    { label: 'Predicted Income', value: inr(fc.predicted_income?.[0]), icon: IndianRupee, gradient: 'from-emerald-500 to-emerald-600' },
    { label: 'Predicted Expenses', value: inr(fc.predicted_expenses?.[0]), icon: Wallet, gradient: 'from-red-500 to-red-600' },
    { label: 'Predicted Net Flow', value: inr(predictedNet), icon: Scale, gradient: netPositive ? 'from-blue-500 to-indigo-600' : 'from-orange-500 to-red-500' },
    { label: 'Predicted Balance', value: inr(fc.predicted_closing_balance?.[0]), icon: CalendarClock, gradient: 'from-purple-500 to-pink-600' },
  ] : [];

  return (
    <MainLayout
      title="Forecasting"
      subtitle="ML-predicted future cash flow"
      onVoiceCommandSuccess={load}
    >
      {loading ? <Spinner /> : (
        <>
          {error && (
            <div className="flex items-center gap-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-5">
              <AlertTriangle size={16} className="shrink-0" />
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
            {/* Model Controls */}
            <Card
              title="Model Controls"
              subtitle="Random Forest regressor"
              className="h-full"
              action={
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-lg">
                  <Brain size={17} className="text-white" />
                </div>
              }
            >
              <div className="space-y-5">
                {/* Horizon selector */}
                <div>
                  <label className="block text-[11px] font-bold text-app-muted uppercase tracking-wider mb-2">Forecast Horizon</label>
                  <div className="flex gap-1.5 p-1 rounded-xl bg-app-bg/70 border border-app-border/60">
                    {[1, 3, 6].map(h => (
                      <button
                        key={h}
                        onClick={() => setHorizon(h)}
                        className={`flex-1 py-2 rounded-lg text-[13px] font-bold transition-all duration-200 ${
                          horizon === h
                            ? 'bg-gradient-to-r from-brand-600 to-purple-600 text-white shadow-md shadow-brand-500/30'
                            : 'text-app-muted hover:text-app-text hover:bg-white'
                        }`}
                      >
                        {h} mo
                      </button>
                    ))}
                  </div>
                </div>

                {/* Train button */}
                <button
                  onClick={train}
                  disabled={training}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-brand-600 via-purple-600 to-pink-600 hover:from-brand-700 hover:via-purple-700 hover:to-pink-700 shadow-lg shadow-brand-500/30 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-60 disabled:pointer-events-none"
                >
                  {training ? (
                    <><RefreshCw size={15} className="animate-spin" /> Training…</>
                  ) : hasForecast ? (
                    <><RefreshCw size={15} /> Retrain Model</>
                  ) : (
                    <><Play size={15} /> Train Model</>
                  )}
                </button>

                {/* Status badges */}
                {hasForecast && (
                  <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5">
                    <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
                    <p className="text-[11px] font-semibold text-emerald-700">
                      Model trained · {fc.months?.length || horizon}-month horizon
                    </p>
                  </div>
                )}
                {insufficient && (
                  <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-3">
                    <div className="flex items-start gap-2">
                      <AlertTriangle size={14} className="text-amber-600 mt-0.5 shrink-0" />
                      <p className="text-[11px] text-amber-800 leading-relaxed">{fc.message}</p>
                    </div>
                  </div>
                )}
                {!fc && !insufficient && (
                  <div className="rounded-xl bg-blue-50 border border-blue-200 px-3.5 py-3">
                    <p className="text-[11px] text-blue-800 leading-relaxed">
                      Train the model to generate cash-flow predictions from your transaction history. Needs ~9+ months of data.
                    </p>
                  </div>
                )}

                {/* Metrics */}
                {metrics.length > 0 && (
                  <div>
                    <p className="text-[11px] font-bold text-app-muted uppercase tracking-wider mb-2">Model Evaluation</p>
                    <p className="text-[10px] text-app-muted/70 mb-2.5">Chronological holdout</p>
                    <div className="grid grid-cols-3 gap-2">
                      {metrics.map(({ label, value }) => (
                        <MetricTile key={label} label={label} value={value} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* Forecast chart */}
            <Card
              title="Cash Flow Forecast"
              subtitle={hasForecast ? `Next ${fc.months?.length || horizon} month${(fc.months?.length || horizon) > 1 ? 's' : ''} prediction` : 'Awaiting model'}
              className="lg:col-span-2 h-full"
              action={
                <span className="flex items-center gap-1.5 text-[10px] font-bold px-3 py-1.5 rounded-full bg-gradient-to-r from-purple-500 to-pink-600 text-white shadow-md shadow-purple-500/30">
                  <Sparkles size={11} /> AI PREDICTION
                </span>
              }
            >
              {hasForecast ? (
                <>
                  {/* Hero prediction stat */}
                  <div className="flex flex-wrap items-end justify-between gap-4 mb-5 pb-4 border-b border-app-border/50">
                    <div>
                      <p className="text-[10px] font-bold text-app-muted uppercase tracking-wider">Expected Balance · Next Month</p>
                      <p className={`text-3xl font-bold mt-1 ${netPositive ? 'text-app-text' : 'text-red-600'}`}>
                        {inrCompact(fc.predicted_closing_balance?.[0] ?? 0)}
                      </p>
                    </div>
                    <div className="flex items-center gap-4 text-right">
                      <div>
                        <p className="text-[10px] text-app-muted font-medium">Income</p>
                        <p className="text-sm font-bold text-emerald-600">{inrCompact(fc.predicted_income?.[0])}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-app-muted font-medium">Expenses</p>
                        <p className="text-sm font-bold text-red-500">{inrCompact(fc.predicted_expenses?.[0])}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-app-muted font-medium">Net</p>
                        <p className={`text-sm font-bold ${netPositive ? 'text-emerald-600' : 'text-red-600'}`}>
                          {netPositive ? '+' : ''}{inrCompact(predictedNet)}
                        </p>
                      </div>
                    </div>
                  </div>
                  <ForecastChart data={chartData} />
                </>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center mb-4">
                    <Brain size={28} className="text-purple-500" />
                  </div>
                  <p className="text-sm font-bold text-app-text">No forecast yet</p>
                  <p className="text-xs text-app-muted mt-1.5 max-w-xs leading-relaxed">
                    {fc?.message || 'Train the model to generate predictions from your transaction history.'}
                  </p>
                </div>
              )}
            </Card>
          </div>

          {hasForecast && (
            <>
              {/* Predicted summary cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
                {summaryCards.map(({ label, value, icon: Icon, gradient }) => (
                  <div key={label} className="relative overflow-hidden bg-white rounded-2xl border border-app-border/60 p-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className={`absolute -right-3 -top-3 w-14 h-14 rounded-full bg-gradient-to-br ${gradient} opacity-10`} />
                    <div className="flex items-center gap-3 relative">
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg shrink-0`}>
                        <Icon size={17} className="text-white" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold text-app-muted uppercase tracking-wider truncate">{label}</p>
                        <p className="text-base font-bold text-app-text truncate">{value}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* Net cash flow history */}
                <Card
                  title="Net Cash Flow — History"
                  subtitle="Actual monthly net flow"
                  action={
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                      <span className="text-[10px] text-app-muted font-semibold">Actual</span>
                    </div>
                  }
                >
                  <ResponsiveContainer width="100%" height={240}>
                    <LineChart data={netHistory} margin={{ top: 5, right: 8, left: -14, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#eef2f8" vertical={false} />
                      <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={inrCompact} width={52} />
                      <Tooltip formatter={(v) => inr(v)} contentStyle={tooltipStyle} />
                      <Line type="monotone" dataKey="Net Cash Flow" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 3, fill: '#2563EB', strokeWidth: 0 }} activeDot={{ r: 5 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </Card>

                {/* Forecast summary */}
                <Card title="Forecast Summary" subtitle="How predictions are made">
                  <div className="space-y-1">
                    {[
                      { k: 'Predicted income (next month)', v: inr(fc.predicted_income?.[0]), tone: 'text-emerald-600' },
                      { k: 'Predicted expenses (next month)', v: inr(fc.predicted_expenses?.[0]), tone: 'text-red-500' },
                      { k: 'Predicted net cash flow', v: inr(predictedNet), tone: netPositive ? 'text-emerald-600' : 'text-red-600' },
                      { k: 'Predicted closing balance', v: inr(fc.predicted_closing_balance?.[0]), tone: 'text-app-text' },
                    ].map(({ k, v, tone }) => (
                      <div key={k} className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-app-bg/60 transition-colors">
                        <span className="text-[12px] text-app-muted font-medium">{k}</span>
                        <span className={`text-[13px] font-bold ${tone}`}>{v}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 rounded-xl bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-100 px-4 py-3">
                    <div className="flex items-start gap-2.5">
                      <Sparkles size={14} className="text-purple-600 mt-0.5 shrink-0" />
                      <p className="text-[11px] text-purple-900 leading-relaxed">
                        Random Forest regressors trained per target (income &amp; expenses) with lag, rolling-average and seasonal features; recursive multi-step forecast. Metrics measured on a chronological holdout.
                      </p>
                    </div>
                  </div>
                </Card>
              </div>
            </>
          )}
        </>
      )}
    </MainLayout>
  );
}
