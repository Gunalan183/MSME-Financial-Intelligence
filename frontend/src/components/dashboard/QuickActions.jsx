import { Upload, Plus, BarChart3, Download } from 'lucide-react';
import Card from '../common/Card';

const actions = [
  { icon: Upload, label: 'Upload Bank Statement', desc: 'CSV or XLSX', color: 'bg-blue-50 text-brand-600' },
  { icon: Plus, label: 'Add Transaction', desc: 'Manual entry', color: 'bg-emerald-50 text-success-600' },
  { icon: BarChart3, label: 'View Reports', desc: 'Analytics & exports', color: 'bg-purple-50 text-purple-600' },
  { icon: Download, label: 'Download Report', desc: 'PDF / Excel / CSV', color: 'bg-orange-50 text-orange-500' },
];

export default function QuickActions({ onAction }) {
  return (
    <Card title="Quick Actions">
      <div className="grid grid-cols-2 gap-3">
        {actions.map(({ icon: Icon, label, desc, color }) => (
          <button
            key={label}
            onClick={() => onAction?.(label)}
            className="flex flex-col items-start gap-2 p-3.5 rounded-xl border border-app-border hover:border-brand-500/40 hover:shadow-sm transition-all text-left bg-white"
          >
            <span className={`w-9 h-9 rounded-lg ${color} flex items-center justify-center`}>
              <Icon size={17} />
            </span>
            <span>
              <span className="block text-[12px] font-semibold text-app-text leading-tight">{label}</span>
              <span className="block text-[10px] text-app-muted mt-0.5">{desc}</span>
            </span>
          </button>
        ))}
      </div>
    </Card>
  );
}
