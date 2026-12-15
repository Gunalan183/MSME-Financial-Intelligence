import { useEffect, useState } from 'react';
import { FileText, Download, FileSpreadsheet, File, Zap } from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { reportsApi } from '../services/data';
import api from '../services/api';
import { Spinner } from '../components/common/Feedback';

const formats = [
  { id: 'pdf', label: 'PDF', icon: FileText },
  { id: 'xlsx', label: 'Excel', icon: FileSpreadsheet },
  { id: 'csv', label: 'CSV', icon: File },
];

export default function Reports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('');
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
      <Card>
        <div className="flex flex-wrap items-center gap-3 mb-5">
          <label className="text-xs font-medium text-app-muted">From</label>
          <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="px-3 py-2 text-sm border border-app-border rounded-lg bg-white outline-none focus:border-brand-500" />
          <label className="text-xs font-medium text-app-muted">To</label>
          <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="px-3 py-2 text-sm border border-app-border rounded-lg bg-white outline-none focus:border-brand-500" />
          <p className="text-[11px] text-app-muted ml-auto">Reports are generated from your stored financial data.</p>
        </div>

        {loading ? <Spinner /> : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {reports.map((r) => (
              <div key={r.id} className="flex items-center justify-between gap-3 p-4 rounded-xl border border-app-border hover:border-brand-500/40 hover:shadow-sm transition-all">
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-app-text">{r.name}</p>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  {formats.map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      onClick={() => download(r.id, id)}
                      disabled={downloading === `${r.id}-${id}`}
                      title={`${label} download`}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-app-border text-[11px] font-medium text-app-text hover:bg-app-bg disabled:opacity-50"
                    >
                      <Icon size={13} /> {label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {downloading && <p className="text-xs text-success-600 mt-4 font-medium">Preparing export…</p>}
      </Card>

      <Card title="Power BI Export" className="mt-4">
        <p className="text-[13px] text-app-muted leading-relaxed">
          Download a ZIP of clean CSV extracts (transactions, monthly cash flow, receivables, payables, health scores) for Power BI Desktop.
          See <code className="text-[11px] bg-app-bg px-1.5 py-0.5 rounded">docs/POWERBI_GUIDE.md</code> for the import walkthrough.
        </p>
        <Button variant="secondary" size="sm" className="mt-3" onClick={downloadPowerBI} disabled={downloading === 'powerbi'}>
          <Zap size={14} /> Download Power BI CSV Pack
        </Button>
      </Card>
    </MainLayout>
  );
}
