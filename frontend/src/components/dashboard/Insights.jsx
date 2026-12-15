import { Lightbulb, ChevronRight, CheckCircle2 } from 'lucide-react';
import Card from '../common/Card';
import Button from '../common/Button';
import Modal from '../common/Modal';
import { useState } from 'react';

export function TopInsights({ items = [] }) {
  return (
    <Card
      title="Top Insights"
      action={<button className="text-xs font-medium text-brand-600 hover:underline flex items-center gap-0.5">View All <ChevronRight size={13} /></button>}
    >
      {items.length === 0 ? (
        <p className="text-[13px] text-app-muted py-6 text-center">No insights yet — they generate automatically from your data.</p>
      ) : (
        <div className="space-y-3">
          {items.map((t, i) => (
            <div key={i} className="flex items-start gap-2.5">
              <span className="mt-0.5 w-6 h-6 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                <Lightbulb size={13} className="text-brand-600" />
              </span>
              <p className="text-[13px] text-app-text leading-snug">{t}</p>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

export function AIRecommendations({ items = [] }) {
  const [modalOpen, setModalOpen] = useState(false);
  return (
    <Card title="AI Financial Recommendations">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-brand-600 flex items-center justify-center text-2xl">🤖</div>
        <div>
          <p className="text-[13px] font-semibold text-app-text">FinIntel Assistant</p>
          <p className="text-[11px] text-app-muted">AI-powered insights from your data</p>
        </div>
      </div>
      {items.length === 0 ? (
        <p className="text-[13px] text-app-muted py-4 text-center">No recommendations right now — your finances look balanced.</p>
      ) : (
        <div className="space-y-3">
          {items.map((r, i) => (
            <div key={i} className="flex items-start gap-2.5">
              <CheckCircle2 size={15} className="text-success-600 mt-0.5 shrink-0" />
              <p className="text-[13px] text-app-text leading-snug">{r}</p>
            </div>
          ))}
        </div>
      )}
      <Button variant="purple" className="mt-4 w-full" onClick={() => setModalOpen(true)}>
        Apply Suggestions
      </Button>
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Apply Suggestions">
        <p className="text-sm text-app-muted leading-relaxed">
          These recommendations are advisory only. Applying them will not modify any financial records automatically.
          You can review each suggestion and apply changes manually.
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
          <Button variant="purple" onClick={() => setModalOpen(false)}>Got it</Button>
        </div>
      </Modal>
    </Card>
  );
}
