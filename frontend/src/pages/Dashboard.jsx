import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import KPICard from '../components/dashboard/KPICard';
import Card from '../components/common/Card';
import { CashFlowChart, ForecastChart } from '../components/dashboard/Charts';
import FinancialHealth from '../components/dashboard/FinancialHealth';
import WorkingCapital from '../components/dashboard/WorkingCapital';
import { TopInsights, AIRecommendations } from '../components/dashboard/Insights';
import UpcomingPayments from '../components/dashboard/UpcomingPayments';
import RecentTransactions from '../components/dashboard/RecentTransactions';
import QuickActions from '../components/dashboard/QuickActions';
import TransactionModal from '../components/transactions/TransactionModal';
import { dashboard, forecast, health, insightsApi, workingCapital, transactions, receivables } from '../services/data';
import { inrCompact } from '../utils/format';
import { Spinner } from '../components/common/Feedback';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const navigate = useNavigate();

  const load = useCallback(async () => {
    try {
      const [ov, cf, cat, fc, hc, ins, wc, tx, rc] = await Promise.all([
        dashboard.overview(), dashboard.cashFlow(), dashboard.expenses(),
        forecast.get().catch(() => null), health.get().catch(() => null),
        insightsApi.list().catch(() => []), workingCapital.get().catch(() => null),
        transactions.list({ page_size: 6 }),
        receivables.list().catch(() => []),
      ]);
      setData({ ov, cf: cf.series || [], cat: cat.categories || [], fc, hc, ins, wc, tx: tx.items || [], rc });
      setError('');
    } catch (e) {
      setError(e.response?.data?.detail || 'Failed to load dashboard data.');
    }
  }, []);

  useEffect(() => { load(); }, [load, refreshKey]);

  const handleQuickAction = (label) => {
    if (label === 'Add Transaction') setModalOpen(true);
    else if (label === 'View Reports') navigate('/reports');
    else if (label === 'Upload Bank Statement') navigate('/transactions');
    else if (label === 'Download Report') navigate('/reports');
  };

  if (error) {
    return <MainLayout title="MSME Financial Intelligence" subtitle="Analyse. Forecast. Grow.">
      <Card><p className="text-sm text-danger-500 py-8 text-center">{error}</p></Card>
    </MainLayout>;
  }
  if (!data) {
    return <MainLayout title="MSME Financial Intelligence" subtitle="Analyse. Forecast. Grow."><Spinner /></MainLayout>;
  }

  const { ov, cf, cat, fc, hc, ins, wc, tx, rc } = data;

  // Chart series shape expected by CashFlowChart: {month, income, expenses, balance}
  const chartData = cf.map(m => ({
    month: fmtMonth(m.month), income: m.income, expenses: m.expenses, balance: m.balance ?? m.net,
  }));
  const forecastChart = buildForecastSeries(cf, fc);
  const healthData = mapHealth(hc);
  const wcData = mapWC(wc);
  const upcoming = (rc || []).filter(i => i.status !== 'paid').slice(0, 3).map(i => ({
    name: i.customer_name || i.invoice_number, amount: Number(i.pending_amount),
    due: i.due_date ? new Date(i.due_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '—',
    status: i.status === 'overdue' ? 'overdue' : 'pending',
  }));
  const txRows = tx.map(t => ({
    id: t.id, date: t.transaction_date, description: t.description,
    type: t.transaction_type === 'income' ? 'Income' : 'Expense',
    amount: Number(t.amount), status: t.payment_status, rawType: t.transaction_type,
  }));
  const insightTexts = (ins || []).slice(0, 4).map(i => i.title ? `${i.title}: ${i.explanation}` : i.explanation);
  const recs = (ins || []).slice(0, 3).map(i => i.suggested_action || i.title);

  const handleVoiceCommandSuccess = (result) => {
    // Refresh dashboard data after voice command
    setRefreshKey(k => k + 1);
  };

  return (
    <MainLayout
      title="MSME Financial Intelligence"
      subtitle="Analyse. Forecast. Grow."
      onSearch={undefined}
      onVoiceCommandSuccess={handleVoiceCommandSuccess}
    >
      <div className="flex items-center justify-between mb-4">
        <p className="text-[11px] text-app-muted">Live data from your business records</p>
        <button onClick={() => setRefreshKey(k => k + 1)} className="text-xs font-medium text-brand-600 hover:underline">Refresh</button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4 mb-4">
        <KPICard type="revenue" title="Total Revenue" value={ov.total_revenue} change={pctChange(ov.revenue_growth_pct)} sub="vs last period" />
        <KPICard type="expenses" title="Total Expenses" value={ov.total_expenses} change={pctChange(ov.expense_growth_pct)} sub="vs last period" />
        <KPICard type="net" title="Net Cash Flow" value={ov.net_cash_flow} sub={`Closing balance ${inrCompact(ov.closing_balance)}`} />
        <KPICard type="receivables" title="Receivables" value={ov.receivables_outstanding} status="outstanding" />
        <KPICard type="payables" title="Payables" value={ov.payables_outstanding} status="outstanding" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <Card title="Cash Flow Trend" subtitle="Income, expenses & cash balance" className="lg:col-span-2">
          {chartData.length ? <CashFlowChart data={chartData} /> : <EmptyMsg />}
        </Card>
        <FinancialHealth data={healthData} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <Card title="Cash Flow Forecast"
          action={<span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-50 text-purple-600 border border-purple-200">AI PREDICTION</span>}>
          {fc && fc.status === 'ok' ? (
            <>
              <div className="flex items-end justify-between mb-1">
                <div>
                  <p className="text-2xl font-bold text-app-text">{inrCompact(fc.predicted_closing_balance?.[0] ?? 0)}</p>
                  <p className="text-xs text-app-muted mt-0.5">Expected Cash Balance Next Month</p>
                </div>
                {fc.metrics && <p className="text-[10px] text-app-muted">MAPE {fc.metrics?.income?.model?.mape ?? '—'}%</p>}
              </div>
              <ForecastChart data={forecastChart} />
            </>
          ) : (
            <p className="text-[13px] text-app-muted py-8 text-center">
              {fc?.message || 'Train the forecasting model to see predictions.'}
            </p>
          )}
        </Card>
        <WorkingCapital data={wcData} />
        <TopInsights items={insightTexts} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <UpcomingPayments items={upcoming} />
        <RecentTransactions rows={txRows} />
        <AIRecommendations items={recs} />
      </div>

      <div className="mt-4">
        <QuickActions onAction={handleQuickAction} />
      </div>

      <TransactionModal open={modalOpen} onClose={() => setModalOpen(false)}
        onSubmit={async (d) => { await transactions.create(d); setRefreshKey(k => k + 1); }} />
    </MainLayout>
  );
}

function fmtMonth(m) {
  if (!m) return '';
  const [y, mo] = m.split('-').map(Number);
  return new Date(y, mo - 1, 1).toLocaleDateString('en-IN', { month: 'short' });
}

function pctChange(v) {
  if (v == null) return null;
  return `${v >= 0 ? '+' : ''}${v}%`;
}

function buildForecastSeries(cf, fc) {
  const hist = (cf || []).slice(-3).map(m => ({ month: fmtMonth(m.month), actual: m.balance ?? m.net }));
  const fut = (fc?.months || []).map((m, i) => ({
    month: fmtMonth(m),
    predicted: fc.predicted_closing_balance?.[i],
  }));
  return [...hist, ...fut];
}

function mapHealth(hc) {
  const compMap = {
    liquidity: 'Liquidity', profitability: 'Profitability', cash_flow_stability: 'Cash Flow Stability',
    receivables_management: 'Receivables', debt_payment_management: 'Payment Management',
  };
  const statusLabel = { good: 'Good', moderate: 'Moderate', warning: 'Needs Attention', bad: 'Poor' };
  const indicators = Object.entries(hc?.components || {}).map(([k, v]) => {
    if (v?.score == null) {
      return { name: compMap[k] || k, status: 'na', label: '—' };
    }
    const s = v.score;
    const st = s >= 75 ? 'good' : s >= 50 ? 'moderate' : s >= 30 ? 'warning' : 'bad';
    return { name: compMap[k] || k, status: st, label: statusLabel[st] };
  });
  if (!hc || hc.status === 'incomplete' || hc.score == null) {
    return {
      score: 0, status: 'Incomplete', indicators,
      recommendation: 'Not enough data for a reliable score yet — add several months of transactions, invoices and payables, then recalculate from the Financial Health page.',
    };
  }
  const worst = indicators.find(i => i.status === 'warning' || i.status === 'bad');
  return {
    score: Math.round(hc.score), status: hc.classification,
    indicators,
    recommendation: worst ? `Focus on ${worst.name.toLowerCase()} — it is your weakest component.` : 'Your financial position looks balanced across all components.',
  };
}

function mapWC(wc) {
  if (!wc) return { workingCapital: 0, currentAssets: 0, currentLiabilities: 0, currentRatio: 0, status: '—' };
  return {
    workingCapital: wc.working_capital, currentAssets: wc.current_assets,
    currentLiabilities: wc.current_liabilities, currentRatio: wc.current_ratio,
    status: wc.status,
  };
}

function EmptyMsg() {
  return <p className="text-[13px] text-app-muted py-16 text-center">No transaction data yet. Add transactions or import a bank statement to see analytics.</p>;
}
