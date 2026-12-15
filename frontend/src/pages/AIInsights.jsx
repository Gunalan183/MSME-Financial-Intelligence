import { useCallback, useEffect, useState } from 'react';
import { Lightbulb, AlertTriangle, TrendingDown, Wallet, RefreshCw, Sparkles, CheckCircle2 } from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { insightsApi } from '../services/data';
import { Spinner } from '../components/common/Feedback';

const priorityStyle = {
  high: 'bg-red-50 text-danger-500 border-red-200',
  medium: 'bg-amber-50 text-amber-600 border-amber-200',
  low: 'bg-blue-50 text-brand-600 border-blue-200',
};

const icons = [TrendingDown, Wallet, AlertTriangle, Lightbulb, Sparkles];

export default function AIInsights() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  return (
    <MainLayout title="AI Insights" subtitle="Smart financial recommendations">

      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-app-muted">{items.length} active insights</p>
        <Button size="sm" variant="secondary" onClick={regenerate}><RefreshCw size={14} /> Regenerate</Button>
      </div>

      {error && <p className="text-sm text-danger-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-4">{error}</p>}
      {loading ? <Spinner /> : items.length === 0 ? (
        <Card><p className="text-sm text-app-muted text-center py-10">No insights right now — your finances look balanced.</p></Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {items.map((i, idx) => {
            const Icon = icons[idx % icons.length];
            return (
              <Card key={i.id}>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                    <Icon size={18} className="text-brand-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-[14px] font-semibold text-app-text">{i.title}</h4>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase ${priorityStyle[i.priority] || priorityStyle.medium}`}>{i.priority}</span>
                    </div>
                    <p className="text-[13px] text-app-muted mt-1 leading-relaxed">{i.explanation}</p>
                    {i.metric && <p className="text-[11px] text-app-text font-medium mt-1.5">Metric: {i.metric}</p>}
                    {i.suggested_action && (
                      <p className="text-[12px] text-brand-700 mt-2 bg-blue-50/60 rounded-lg px-3 py-2 leading-relaxed">
                        <span className="font-semibold">Suggested action: </span>{i.suggested_action}
                      </p>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </MainLayout>
  );
}
