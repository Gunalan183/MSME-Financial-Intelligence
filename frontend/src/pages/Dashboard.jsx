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
import { RefreshCw, TrendingUp, TrendingDown, Calendar, DollarSign, PieChart, Activity } from 'lucide-react';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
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

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await load();
    setIsRefreshing(false);
  };

  const handleQuickAction = (label) => {
    if (label === 'Add Transaction') setModalOpen(true);
    else if (label === 'View Reports') navigate('/reports');
    else if (label === 'Upload Bank Statement') navigate('/transactions');
    else if (label === 'Download Report') navigate('/reports');
  };

  if (error) {
    return (
      <MainLayout title="Dashboard" subtitle="Financial overview">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
              <TrendingDown size={32} className="text-red-500" />
            </div>
            <h3 className="text-lg font-semibold text-app-text mb-2">Failed to load dashboard</h3>
            <p className="text-sm text-app-muted mb-4">{error}</p>
            <button
              onClick={handleRefresh}
              className="px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!data) {
    return (
      <MainLayout title="Dashboard" subtitle="Financial overview">
        <div className="flex items-center justify-center min-h-[400px]">
          <Spinner />
        </div>
      </MainLayout>
    );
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
  const recs = buildRecommendations({ ov, hc, wc, cf });

  const handleVoiceCommandSuccess = (result) => {
    // Refresh dashboard data after voice command
    setRefreshKey(k => k + 1);
  };

  // Calculate summary stats
  const totalRevenue = ov?.total_revenue || 0;
  const totalExpenses = ov?.total_expenses || 0;
  const netCashFlow = ov?.net_cash_flow || 0;
  const cashFlowPositive = netCashFlow >= 0;

  return (
    <MainLayout
      title="Dashboard"
      subtitle="Financial overview & insights"
      onSearch={undefined}
      onVoiceCommandSuccess={handleVoiceCommandSuccess}
    >
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-600 to-purple-600 flex items-center justify-center">
              <Activity size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-app-text">Financial Dashboard</h1>
              <p className="text-sm text-app-muted">Real-time business performance metrics</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-medium text-emerald-700">Live Data</span>
          </div>
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-app-border rounded-lg text-sm font-medium text-app-text hover:bg-app-bg transition-all duration-200 disabled:opacity-50"
          >
            <RefreshCw size={16} className={isRefreshing ? 'animate-spin' : ''} />
            {isRefreshing ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* KPI Cards Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4 mb-8">
        <KPICard
          type="revenue"
          title="Total Revenue"
          value={ov?.total_revenue}
          change={pctChange(ov?.revenue_growth_pct)}
          sub="vs last period"
        />
        <KPICard
          type="expenses"
          title="Total Expenses"
          value={ov?.total_expenses}
          change={pctChange(ov?.expense_growth_pct)}
          sub="vs last period"
        />
        <KPICard
          type="net"
          title="Net Cash Flow"
          value={ov?.net_cash_flow}
          sub={`Closing balance ${inrCompact(ov?.closing_balance)}`}
        />
        <KPICard
          type="receivables"
          title="Receivables"
          value={ov?.receivables_outstanding}
          status="outstanding"
        />
        <KPICard
          type="payables"
          title="Payables"
          value={ov?.payables_outstanding}
          status="outstanding"
        />
      </div>

      {/* Main Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Cash Flow Trend - Large Chart */}
        <div className="lg:col-span-2">
          <Card
            title="Cash Flow Trend"
            subtitle="Income, expenses & cash balance over time"
            className="h-full"
            action={
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-emerald-500" />
                  <span className="text-[10px] text-app-muted">Income</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-orange-500" />
                  <span className="text-[10px] text-app-muted">Expenses</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-blue-500" />
                  <span className="text-[10px] text-app-muted">Balance</span>
                </div>
              </div>
            }
          >
            {chartData.length ? (
              <CashFlowChart data={chartData} />
            ) : (
              <EmptyState
                icon={<TrendingUp size={48} className="text-app-muted" />}
                title="No cash flow data"
                description="Add transactions to see your cash flow trends"
              />
            )}
          </Card>
        </div>

        {/* Financial Health */}
        <FinancialHealth data={healthData} />
      </div>

      {/* Secondary Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Cash Flow Forecast */}
        <Card
          title="Cash Flow Forecast"
          subtitle="AI-powered predictions"
          className="h-full"
          action={
            <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-gradient-to-r from-purple-50 to-purple-100 text-purple-600 border border-purple-200">
              AI PREDICTION
            </span>
          }
        >
          {fc && fc.status === 'ok' ? (
            <>
              <div className="flex items-end justify-between mb-4">
                <div>
                  <p className="text-3xl font-bold text-app-text">{inrCompact(fc.predicted_closing_balance?.[0] ?? 0)}</p>
                  <p className="text-xs text-app-muted mt-1">Expected Cash Balance Next Month</p>
                </div>
                {fc.metrics && (
                  <div className="text-right">
                    <p className="text-[10px] text-app-muted">Model Accuracy</p>
                    <p className="text-sm font-semibold text-app-text">{fc.metrics?.income?.model?.mape?.toFixed(1) ?? '—'}% MAPE</p>
                  </div>
                )}
              </div>
              <ForecastChart data={forecastChart} />
            </>
          ) : (
            <EmptyState
              icon={<Calendar size={48} className="text-app-muted" />}
              title="No forecast available"
              description={fc?.message || 'Train the forecasting model to see predictions'}
            />
          )}
        </Card>

        {/* Working Capital */}
        <WorkingCapital data={wcData} />

        {/* Top Insights */}
        <TopInsights items={insightTexts} />
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Upcoming Payments */}
        <UpcomingPayments items={upcoming} />

        {/* Recent Transactions */}
        <RecentTransactions rows={txRows} />

        {/* AI Recommendations */}
        <AIRecommendations items={recs} />
      </div>

      {/* Quick Actions */}
      <QuickActions onAction={handleQuickAction} />

      {/* Transaction Modal */}
      <TransactionModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={async (d) => {
          await transactions.create(d);
          setRefreshKey(k => k + 1);
        }}
      />
    </MainLayout>
  );
}

// Empty State Component
function EmptyState({ icon, title, description }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="w-16 h-16 rounded-full bg-app-bg flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="text-sm font-semibold text-app-text mb-1">{title}</h3>
      <p className="text-xs text-app-muted">{description}</p>
    </div>
  );
}

// Utility functions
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

// Rule-based AI suggestions derived from live dashboard data.
// Returns up to 4 prioritized, actionable recommendations.
function buildRecommendations({ ov, hc, wc, cf }) {
  const recs = [];
  if (!ov) return recs;

  const revenue = Number(ov.total_revenue) || 0;
  const expenses = Number(ov.total_expenses) || 0;
  const net = Number(ov.net_cash_flow) || 0;
  const receivables = Number(ov.receivables_outstanding) || 0;
  const payables = Number(ov.payables_outstanding) || 0;
  const revGrowth = ov.revenue_growth_pct;
  const expGrowth = ov.expense_growth_pct;
  const wcValue = Number(wc?.working_capital) || 0;
  const ratio = Number(wc?.current_ratio) || 0;

  // 1. Cash flow health — highest priority
  if (net < 0) {
    recs.push({
      priority: 1,
      text: 'Net cash flow is negative — cut non-essential expenses and accelerate receivables collection immediately.',
    });
  } else if (revenue > 0 && net / revenue > 0.35) {
    recs.push({
      priority: 2,
      text: 'Strong margins detected — allocate surplus cash flow toward a reserve before large commitments.',
    });
  }

  // 2. Receivables pressure
  if (revenue > 0 && receivables / revenue > 0.35) {
    recs.push({
      priority: 1,
      text: `Receivables are ${Math.round((receivables / revenue) * 100)}% of revenue — follow up on overdue invoices and offer early-payment discounts.`,
    });
  } else if (receivables > 0) {
    recs.push({
      priority: 3,
      text: 'Keep receivables collection tight — send payment reminders 3 days before due dates.',
    });
  }

  // 3. Expense growth vs revenue growth
  if (revGrowth != null && expGrowth != null && expGrowth > revGrowth + 5 && expenses > 0) {
    recs.push({
      priority: 2,
      text: `Expenses are growing faster than revenue (${expGrowth >= 0 ? '+' : ''}${expGrowth}% vs ${revGrowth >= 0 ? '+' : ''}${revGrowth}%) — audit top expense categories and renegotiate vendor terms.`,
    });
  }

  // 4. Revenue decline
  if (revGrowth != null && revGrowth < -5) {
    recs.push({
      priority: 1,
      text: `Revenue fell ${Math.abs(revGrowth).toFixed(1)}% — review your sales pipeline, follow up dormant customers, and check for lost accounts.`,
    });
  }

  // 5. Working capital / liquidity
  if (wcValue < 0 || (ratio > 0 && ratio < 1)) {
    recs.push({
      priority: 1,
      text: 'Working capital is tight — prioritize collections, defer discretionary spending, and avoid new credit until the current ratio recovers above 1.0.',
    });
  } else if (ratio >= 1.5) {
    recs.push({
      priority: 4,
      text: 'Healthy liquidity — consider deploying idle cash into inventory or growth investments.',
    });
  }

  // 6. Payables
  if (payables > 0 && revenue > 0 && payables / revenue > 0.4) {
    recs.push({
      priority: 2,
      text: 'Payables are high relative to revenue — negotiate extended payment terms with suppliers to improve cash conversion cycle.',
    });
  }

  // 7. Health score weak component
  if (hc?.score != null && hc.score < 60) {
    const compMap = {
      liquidity: 'liquidity', profitability: 'profitability',
      cash_flow_stability: 'cash-flow stability', receivables_management: 'receivables management',
      debt_payment_management: 'debt payments',
    };
    const weak = Object.entries(hc.components || {})
      .filter(([, v]) => v?.score != null)
      .sort((a, b) => a[1].score - b[1].score)[0];
    const weakName = weak ? (compMap[weak[0]] || weak[0]) : null;
    recs.push({
      priority: 2,
      text: weakName
        ? `Financial health score is ${Math.round(hc.score)}/100 — focus on improving ${weakName.replace(/_/g, ' ')} first.`
        : `Financial health score is ${Math.round(hc.score)}/100 — address the weakest components to strengthen your position.`,
    });
  }

  // Fallback: steady-state encouragement
  if (recs.length === 0) {
    recs.push({
      priority: 3,
      text: 'Your finances look balanced — keep monthly expenses below 65% of revenue and maintain a 1-month cash buffer.',
    });
  }

  return recs
    .sort((a, b) => a.priority - b.priority)
    .slice(0, 4)
    .map(r => r.text);
}
