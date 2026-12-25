import { Lightbulb, ChevronRight, CheckCircle2, Sparkles, ArrowRight } from 'lucide-react';
import Card from '../common/Card';
import Button from '../common/Button';
import Modal from '../common/Modal';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export function TopInsights({ items = [] }) {
  const navigate = useNavigate();

  return (
    <Card
      title="Top Insights"
      subtitle="Key observations from your data"
      className="h-full"
      action={
        <button
          onClick={() => navigate('/insights')}
          className="flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 transition-colors"
        >
          View All
          <ChevronRight size={14} />
        </button>
      }
    >
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center mb-3">
            <Lightbulb size={24} className="text-brand-600" />
          </div>
          <p className="text-sm text-app-muted">No insights yet</p>
          <p className="text-xs text-app-muted/70 mt-1">They generate automatically from your data</p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((insight, idx) => (
            <div
              key={idx}
              className="flex items-start gap-3 p-3 rounded-xl bg-gradient-to-r from-blue-50/50 to-indigo-50/30 hover:from-blue-50 hover:to-indigo-50 transition-colors cursor-pointer group"
              onClick={() => navigate('/insights')}
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <Lightbulb size={14} className="text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-medium text-app-text leading-snug line-clamp-2">
                  {insight}
                </p>
                <div className="flex items-center gap-1 mt-1.5">
                  <span className="text-[10px] font-semibold text-brand-600">Learn more</span>
                  <ArrowRight size={10} className="text-brand-600" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

export function AIRecommendations({ items = [] }) {
  const [modalOpen, setModalOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <Card
      title="AI Recommendations"
      subtitle="Smart suggestions for improvement"
      className="h-full"
      action={
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center">
          <Sparkles size={16} className="text-white" />
        </div>
      }
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 flex items-center justify-center shadow-lg">
          <span className="text-2xl">🤖</span>
        </div>
        <div>
          <p className="text-sm font-bold text-app-text">FinIntel Assistant</p>
          <p className="text-[11px] text-app-muted font-medium">AI-powered insights</p>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-6 text-center">
          <div className="w-12 h-12 rounded-full bg-purple-50 flex items-center justify-center mb-3">
            <CheckCircle2 size={24} className="text-purple-600" />
          </div>
          <p className="text-sm text-app-muted">No recommendations</p>
          <p className="text-xs text-app-muted/70 mt-1">Your finances look balanced</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((rec, idx) => (
            <div
              key={idx}
              className="flex items-start gap-2.5 p-2.5 rounded-lg bg-app-bg/50 hover:bg-app-bg transition-colors"
            >
              <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center shrink-0 mt-0.5">
                <CheckCircle2 size={12} className="text-emerald-600" />
              </div>
              <p className="text-[12px] text-app-text leading-snug flex-1">{rec}</p>
            </div>
          ))}
        </div>
      )}

      <Button
        variant="purple"
        className="mt-4 w-full"
        onClick={() => setModalOpen(true)}
      >
        <Sparkles size={16} className="mr-2" />
        Apply Suggestions
      </Button>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Apply Suggestions">
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-100">
            <p className="text-sm text-purple-900 leading-relaxed">
              These recommendations are advisory only. Applying them will not modify any financial records automatically.
              You can review each suggestion and apply changes manually.
            </p>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="purple" onClick={() => { setModalOpen(false); navigate('/insights'); }}>
              View All Insights
            </Button>
          </div>
        </div>
      </Modal>
    </Card>
  );
}
