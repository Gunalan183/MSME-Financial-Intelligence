import { useEffect, useState } from 'react';
import {
  FileText, Download, FileSpreadsheet, File, Zap, Calendar,
  BarChart3, ArrowLeftRight, HandCoins, CreditCard, Wallet,
  HeartPulse, Brain, Loader2, X, Scale,
} from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import Card from '../components/common/Card';
import { reportsApi } from '../services/data';
import api from '../services/api';
import { Spinner } from '../components/common/Feedback';

const REPORT_META = {
  'monthly-summary': { icon: BarChart3, gradient: 'from-blue-500 to-indigo-600', desc: 'Month-by-month income, expenses and net position' },
  'income-expense': { icon: ArrowLeftRight, gradient: 'from-emerald-500 to-teal-600', desc: 'Detailed income vs expense breakdown' },
  'cash-flow-statement': { icon: Wallet, gradient: 'from-cyan-500 to-blue-600', desc: 'Cash inflows, outflows and running balance' },
  'receivables': { icon: HandCoins, gradient: 'from-purple-500 to-violet-600', desc: 'Outstanding customer payments and aging' },
  'payables': { icon: CreditCard, gradient: 'from-orange-500 to-amber-600', desc: 'Pending supplier payments and dues' },
  'working-capital': { icon: Scale, gradient: 'from-teal-500 to-emerald-600', desc: 'Liquidity ratios and capital metrics' },
  'financial-health': { icon: HeartPulse, gradient: 'from-rose-500 to-pink-600', desc: 'Health score and component analysis' },
  'forecast': { icon: Brain, gradient: 'from-violet-500 to-purple-600', desc: 'ML predictions for future cash flow' },
};

const FORMATS = [
  { id: 'pdf', label: 'PDF', icon: FileText, btn: 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100' },
  { id: 'xlsx', label: 'Excel', icon: FileSpreadsheet, btn: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100' },
  { id: 'csv', label: 'CSV', icon: File, btn: 'bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100' },
];

const PRESETS = [
  { label: 'This Month', days: () => [startOfMonth(), today()] },
  { label: 'Last 3 Months', days: () => [addMonths(startOfMonth(), -2), today()] },
  { label: 'This Year', days: () => [`${new Date().getFullYear()}-01-01`, today()] },
  { label: 'All Time', days: () => ['', ''] },
];

function iso(d) { return d.toISOString().slice(0, 10); }
function today() { return iso(new Date()); }
function startOfMonth() { const d = new Date(); return iso(new Date(d.getFullYear(), d.getMonth(), 1)); }
function addMonths(dateStr, n) {
  const d = new Date(dateStr + 'T00:00:00');
  d.setMonth(d.getMonth() + n);
  return iso(d);
}

export default function Reports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(null);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  useEffect(() => {
    reportsApi.list().then(setReports).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const params = () => {
    const p = {};
    if (dateFrom) p.date_from = dateFrom;
    if (dateTo) p.date_to = dateTo;
    return p;
  };

  const hasRange = dateFrom || dateTo;

  const applyPreset = (preset) => {
    const [f, t] = preset.days();
    setDateFrom(f); setDateTo(t);
  };

  const download = async (reportId, format) => {
    setDownloading(`${reportId}-${format}`);
    try {
      const url = reportsApi.exportUrl(reportId, format, params());
      const res = await api.get(url, { responseType: 'blob' });
      const blobUrl = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `${reportId}.${format === 'xlsx' ? 'xlsx' : format}`;
      a.click();
      URL.revokeObjectURL(blobUrl);
    } catch {
      alert('Report generation failed.');
    } finally {
      setDownloading(null);
    }
  };

  const downloadPowerBI = async () => {
    setDownloading('powerbi');
    try {
      const res = await api.get(reportsApi.powerbiUrl, { responseType: 'blob' });
      const blobUrl = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = 'powerbi_extracts.zip';
      a.click();
      URL.revokeObjectURL(blobUrl);
    } catch {
      alert('Power BI pack failed.');
    } finally {
      setDownloading(null);
    }
  };

  return (
    <MainLayout title="Reports" subtitle="Downloadable financial reports">
      {/* Date range filter */}
      <Card className="mb-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-app-muted">
            <Calendar size={15} />
            <span className="text-xs font-bold uppercase tracking-wider">Period</span>
          </div>

          {/* Presets */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-app-bg/70 border border-app-border/60">
            {PRESETS.map(p => (
              <button
                key={p.label}
                onClick={() => applyPreset(p)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                  (p.label === 'All Time' && !hasRange) ?
                    'bg-gradient-to-r from-brand-600 to-purple-600 text-white shadow-md' :
                    'text-app-muted hover:text-app-text hover:bg-white'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <input
              type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)}
              className="px-3 py-2 text-sm border border-app-border rounded-xl bg-white outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 transition-all"
            />
            <span className="text-app-muted text-xs font-bold">→</span>
            <input
              type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)}
              className="px-3 py-2 text-sm border border-app-border rounded-xl bg-white outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 transition-all"
            />
            {hasRange && (
              <button
                onClick={() => { setDateFrom(''); setDateTo(''); }}
                className="p-2 rounded-lg text-app-muted hover:text-red-500 hover:bg-red-50 transition-colors"
                title="Clear dates"
              >
                <X size={15} />
              </button>
            )}
          </div>
        </div>
        <p className="text-[11px] text-app-muted mt-3">
          Reports are generated from your stored financial data{hasRange ? ' for the selected period' : ' across all time'}.
        </p>
      </Card>

      {/* Report cards */}
      {loading ? <Spinner /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
          {reports.map((r) => {
            const meta = REPORT_META[r.id] || { icon: FileText, gradient: 'from-slate-500 to-slate-600', desc: '' };
            const Icon = meta.icon;
            return (
              <div
                key={r.id}
                className="group relative bg-white rounded-2xl border border-app-border/60 p-5 shadow-sm hover:shadow-lg hover:border-brand-300/60 hover:-translate-y-0.5 transition-all duration-300 overflow-hidden"
              >
                <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full bg-gradient-to-br ${meta.gradient} opacity-0 group-hover:opacity-10 transition-opacity`} />
                <div className="relative flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${meta.gradient} flex items-center justify-center shadow-lg shrink-0 group-hover:scale-110 transition-transform`}>
                    <Icon size={20} className="text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] font-bold text-app-text">{r.name}</p>
                    {meta.desc && <p className="text-[11px] text-app-muted mt-0.5 leading-relaxed">{meta.desc}</p>}
                    <div className="flex gap-1.5 mt-3">
                      {FORMATS.map(({ id, label, icon: FmtIcon, btn }) => {
                        const key = `${r.id}-${id}`;
                        const busy = downloading === key;
                        return (
                          <button
                            key={id}
                            onClick={() => download(r.id, id)}
                            disabled={busy || !!downloading}
                            title={`${label} download`}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] font-bold transition-all disabled:opacity-50 ${btn}`}
                          >
                            {busy ? <Loader2 size={12} className="animate-spin" /> : <FmtIcon size={12} />}
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {downloading && (
        <div className="flex items-center gap-2 text-xs text-brand-600 font-semibold mb-4">
          <Loader2 size={14} className="animate-spin" /> Preparing {downloading === 'powerbi' ? 'Power BI pack' : 'export'}…
        </div>
      )}

      {/* Power BI card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-6 shadow-lg">
        <div className="absolute -right-10 -top-10 w-48 h-48 rounded-full bg-white/10 blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <Zap size={22} className="text-white" />
            </div>
            <div>
              <p className="text-white font-bold">Power BI Export</p>
              <p className="text-white/75 text-xs mt-0.5 max-w-md leading-relaxed">
                ZIP of clean CSV extracts — transactions, monthly cash flow, receivables, payables, health scores — ready for Power BI Desktop.
              </p>
            </div>
          </div>
          <button
            onClick={downloadPowerBI}
            disabled={downloading === 'powerbi'}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-purple-700 text-sm font-bold shadow-lg hover:bg-purple-50 hover:-translate-y-0.5 transition-all disabled:opacity-60"
          >
            {downloading === 'powerbi' ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />}
            Download CSV Pack
          </button>
        </div>
      </div>
    </MainLayout>
  );
}
