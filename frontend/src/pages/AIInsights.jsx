import { useCallback, useEffect, useState, useMemo } from 'react';
import {
  Lightbulb, AlertTriangle, TrendingDown, Wallet, RefreshCw, Sparkles,
  CheckCircle2, Clock, Filter, Search, ChevronRight, Info, Zap, Target
} from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { insightsApi } from '../services/data';
import { Spinner } from '../components/common/Feedback';
import { inr } from '../utils/format';

// Priority configuration
const priorityConfig = {
  high: {
    label: 'High Priority',
    icon: AlertTriangle,
    color: 'red',
    bgClass: 'bg-red-50',
    textClass: 'text-red-600',
    borderClass: 'border-red-200',
    badgeClass: 'bg-red-100 text-red-700 border-red-300',
  },
  medium: {
    label: 'Medium Priority',
    icon: Clock,
    color: 'amber',
    bgClass: 'bg-amber-50',
    textClass: 'text-amber-600',
    borderClass: 'border-amber-200',
    badgeClass: 'bg-amber-100 text-amber-700 border-amber-300',
  },
  low: {
    label: 'Low Priority',
    icon: Info,
    color: 'blue',
    bgClass: 'bg-blue-50',
    textClass: 'text-blue-600',
    borderClass: 'border-blue-200',
    badgeClass: 'bg-blue-100 text-blue-700 border-blue-300',
  },
};

// Category icons mapping
const categoryIcons = {
  cash_flow: TrendingDown,
  expenses: Wallet,
  receivables: Lightbulb,
  payables: AlertTriangle,
  revenue: Sparkles,
  default: Zap,
};

export default function AIInsights() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterPriority, setFilterPriority] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showRead, setShowRead] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await insightsApi.list());
      setError('');
    } catch (e) {
      setError(e.response?.data?.detail || 'Failed to load insights.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const regenerate = async () => {
    try {
      setItems(await insightsApi.generate());
    } catch (e) {
      setError(e.response?.data?.detail || 'Generation failed');
    }
  };

  // Statistics
  const stats = useMemo(() => {
    const total = items.length;
    const high = items.filter(i => i.priority === 'high').length;
    const medium = items.filter(i => i.priority === 'medium').length;
    const low = items.filter(i => i.priority === 'low').length;
    const unread = items.filter(i => !i.is_read).length;

    return { total, high, medium, low, unread };
  }, [items]);

  // Filtered insights
  const filteredItems = useMemo(() => {
    return items.filter(item => {
      // Priority filter
      if (filterPriority !== 'all' && item.priority !== filterPriority) return false;
      // Read filter
      if (!showRead && item.is_read) return false;
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          item.title?.toLowerCase().includes(query) ||
          item.explanation?.toLowerCase().includes(query) ||
          item.metric?.toLowerCase().includes(query) ||
          item.suggested_action?.toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [items, filterPriority, showRead, searchQuery]);

  // Group by priority
  const groupedInsights = useMemo(() => {
    const groups = { high: [], medium: [], low: [] };
    filteredItems.forEach(item => {
      if (groups[item.priority]) {
        groups[item.priority].push(item);
      } else {
        groups.medium.push(item);
      }
    });
    return groups;
  }, [filteredItems]);

  // Get icon for insight
  const getInsightIcon = (insight, index) => {
    const metric = insight.metric?.toLowerCase() || '';
    if (metric.includes('cash') || metric.includes('flow')) return TrendingDown;
    if (metric.includes('expense') || metric.includes('cost')) return Wallet;
    if (metric.includes('receivable') || metric.includes('payment')) return Lightbulb;
    if (metric.includes('payable') || metric.includes('debt')) return AlertTriangle;
    if (metric.includes('revenue') || metric.includes('income')) return Sparkles;
    const icons = [TrendingDown, Wallet, AlertTriangle, Lightbulb, Sparkles, Zap];
    return icons[index % icons.length];
  };

  return (
    <MainLayout title="AI Insights" subtitle="Smart financial recommendations powered by analytics">
      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-4 border border-blue-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500 flex items-center justify-center">
              <Sparkles size={20} className="text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-900">{stats.total}</p>
              <p className="text-xs text-blue-600 font-medium">Total Insights</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-2xl p-4 border border-red-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-500 flex items-center justify-center">
              <AlertTriangle size={20} className="text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold text-red-900">{stats.high}</p>
              <p className="text-xs text-red-600 font-medium">High Priority</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-2xl p-4 border border-amber-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center">
              <Clock size={20} className="text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold text-amber-900">{stats.medium}</p>
              <p className="text-xs text-amber-600 font-medium">Medium Priority</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-2xl p-4 border border-emerald-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center">
              <CheckCircle2 size={20} className="text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold text-emerald-900">{stats.unread}</p>
              <p className="text-xs text-emerald-600 font-medium">Unread</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3 flex-wrap">
          {/* Priority Filter */}
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-app-muted" />
            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="px-3 py-2 text-sm border border-app-border rounded-lg bg-white outline-none focus:border-brand-500"
            >
              <option value="all">All Priorities</option>
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>
          </div>

          {/* Show Read Toggle */}
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showRead}
              onChange={(e) => setShowRead(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
            />
            <span className="text-sm text-app-muted">Show read</span>
          </label>
        </div>

        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-app-muted" />
            <input
              type="text"
              placeholder="Search insights..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 text-sm border border-app-border rounded-lg bg-white outline-none focus:border-brand-500 w-64"
            />
          </div>

          {/* Regenerate Button */}
          <Button size="sm" variant="secondary" onClick={regenerate}>
            <RefreshCw size={14} /> Regenerate
          </Button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
          <AlertTriangle size={20} className="text-red-500" />
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Spinner />
        </div>
      ) : filteredItems.length === 0 ? (
        <Card>
          <div className="text-center py-16">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
              <Sparkles size={40} className="text-brand-600" />
            </div>
            <h3 className="text-lg font-semibold text-app-text mb-2">
              {items.length === 0 ? 'No insights yet' : 'No matching insights'}
            </h3>
            <p className="text-sm text-app-muted mb-6">
              {items.length === 0
                ? 'Your finances look balanced! Generate insights to get recommendations.'
                : 'Try adjusting your filters or search query.'}
            </p>
            {items.length === 0 && (
              <Button onClick={regenerate}>
                <Sparkles size={16} /> Generate Insights
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <div className="space-y-8">
          {/* High Priority Section */}
          {groupedInsights.high.length > 0 && (
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-lg bg-red-500 flex items-center justify-center">
                  <AlertTriangle size={16} className="text-white" />
                </div>
                <h3 className="text-lg font-bold text-app-text">High Priority</h3>
                <span className="px-2 py-1 text-xs font-bold bg-red-100 text-red-700 rounded-full">
                  {groupedInsights.high.length}
                </span>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {groupedInsights.high.map((insight, idx) => (
                  <InsightCard
                    key={insight.id}
                    insight={insight}
                    index={idx}
                    config={priorityConfig.high}
                    icon={getInsightIcon(insight, idx)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Medium Priority Section */}
          {groupedInsights.medium.length > 0 && (
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center">
                  <Clock size={16} className="text-white" />
                </div>
                <h3 className="text-lg font-bold text-app-text">Medium Priority</h3>
                <span className="px-2 py-1 text-xs font-bold bg-amber-100 text-amber-700 rounded-full">
                  {groupedInsights.medium.length}
                </span>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {groupedInsights.medium.map((insight, idx) => (
                  <InsightCard
                    key={insight.id}
                    insight={insight}
                    index={idx}
                    config={priorityConfig.medium}
                    icon={getInsightIcon(insight, idx)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Low Priority Section */}
          {groupedInsights.low.length > 0 && (
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center">
                  <Info size={16} className="text-white" />
                </div>
                <h3 className="text-lg font-bold text-app-text">Low Priority</h3>
                <span className="px-2 py-1 text-xs font-bold bg-blue-100 text-blue-700 rounded-full">
                  {groupedInsights.low.length}
                </span>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {groupedInsights.low.map((insight, idx) => (
                  <InsightCard
                    key={insight.id}
                    insight={insight}
                    index={idx}
                    config={priorityConfig.low}
                    icon={getInsightIcon(insight, idx)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </MainLayout>
  );
}

// Insight Card Component
function InsightCard({ insight, index, config, icon: Icon }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Card className={`relative overflow-hidden ${!insight.is_read ? 'ring-2 ring-blue-200' : ''}`}>
      {/* Priority indicator bar */}
      <div className={`absolute left-0 top-0 bottom-0 w-1 ${config.bgClass.replace('50', '500')}`} />

      <div className="pl-4 py-3">
        <div className="flex items-start gap-4">
          {/* Icon */}
          <div className={`w-12 h-12 rounded-xl ${config.bgClass} flex items-center justify-center shrink-0`}>
            <Icon size={22} className={config.textClass} />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0 pt-1">
            {/* Header */}
            <div className="flex items-start justify-between gap-2 mb-3">
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="text-[15px] font-semibold text-app-text leading-tight">
                  {insight.title}
                </h4>
                {!insight.is_read && (
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                )}
              </div>
              <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border uppercase tracking-wide ${config.badgeClass}`}>
                {config.label}
              </span>
            </div>

            {/* Explanation */}
            <p className="text-[13px] text-app-muted leading-relaxed mb-3">
              {insight.explanation}
            </p>

            {/* Metric */}
            {insight.metric && (
              <div className="flex items-center gap-2 mb-3 mt-2">
                <Target size={14} className="text-app-muted" />
                <span className="text-[11px] font-medium text-app-text bg-app-bg px-2 py-1 rounded-md">
                  {insight.metric}
                </span>
              </div>
            )}

            {/* Suggested Action */}
            {insight.suggested_action && (
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-3 mb-3 mt-2 border border-blue-100">
                <p className="text-[12px] text-blue-900 leading-relaxed">
                  <span className="font-semibold">💡 Suggested Action: </span>
                  {insight.suggested_action}
                </p>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-between pt-3 mt-3 border-t border-app-border/50">
              <button
                onClick={() => setExpanded(!expanded)}
                className="text-[12px] font-medium text-brand-600 hover:text-brand-700 flex items-center gap-1"
              >
                {expanded ? 'Show less' : 'Learn more'}
                <ChevronRight size={14} className={`transition-transform ${expanded ? 'rotate-90' : ''}`} />
              </button>

              <div className="flex items-center gap-2">
                {!insight.is_read && (
                  <span className="text-[10px] font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                    New
                  </span>
                )}
                {insight.is_read && (
                  <span className="text-[10px] font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                    Read
                  </span>
                )}
              </div>
            </div>

            {/* Expanded Details */}
            {expanded && (
              <div className="mt-4 pt-4 border-t border-app-border/50 space-y-3">
                <div className="grid grid-cols-2 gap-3 text-[12px]">
                  <div className="p-2 bg-app-bg rounded-lg">
                    <p className="text-app-muted mb-1">Priority Level</p>
                    <p className={`font-semibold ${config.textClass}`}>{config.label}</p>
                  </div>
                  <div className="p-2 bg-app-bg rounded-lg">
                    <p className="text-app-muted mb-1">Status</p>
                    <p className="font-semibold text-app-text">
                      {insight.is_read ? 'Read' : 'Unread'}
                    </p>
                  </div>
                  {insight.generated_at && (
                    <div className="col-span-2 p-2 bg-app-bg rounded-lg">
                      <p className="text-app-muted mb-1">Generated</p>
                      <p className="font-semibold text-app-text">
                        {new Date(insight.generated_at).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
