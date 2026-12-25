import { Upload, Plus, BarChart3, Download, FileText } from 'lucide-react';
import Card from '../common/Card';

const actions = [
  { icon: Upload, label: 'Upload Statement', desc: 'CSV or XLSX', gradient: 'from-blue-500 to-indigo-600', hoverBg: 'hover:from-blue-600 hover:to-indigo-700' },
  { icon: Plus, label: 'Add Transaction', desc: 'Manual entry', gradient: 'from-emerald-500 to-teal-600', hoverBg: 'hover:from-emerald-600 hover:to-teal-700' },
  { icon: BarChart3, label: 'View Reports', desc: 'Analytics & exports', gradient: 'from-purple-500 to-pink-600', hoverBg: 'hover:from-purple-600 hover:to-pink-700' },
  { icon: Download, label: 'Download Report', desc: 'PDF / Excel / CSV', gradient: 'from-orange-500 to-amber-600', hoverBg: 'hover:from-orange-600 hover:to-amber-700' },
];

export default function QuickActions({ onAction }) {
  return (
    <Card
      title="Quick Actions"
      subtitle="Common tasks"
    >
      <div className="grid grid-cols-2 gap-3">
        {actions.map(({ icon: Icon, label, desc, gradient, hoverBg }) => (
          <button
            key={label}
            onClick={() => onAction?.(label)}
            className={`group flex items-center gap-3 p-3.5 rounded-xl bg-gradient-to-br ${gradient} ${hoverBg} text-white shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 text-left`}
          >
            <div className="w-9 h-9 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
              <Icon size={17} className="text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[12px] font-bold leading-tight truncate">{label}</p>
              <p className="text-[10px] text-white/80 font-medium mt-0.5">{desc}</p>
            </div>
          </button>
        ))}
      </div>
    </Card>
  );
}
