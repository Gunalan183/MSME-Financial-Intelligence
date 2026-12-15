import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Download, Upload, Pencil, Trash2, FileSpreadsheet } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import SearchBar from '../components/common/SearchBar';
import StatusBadge from '../components/common/StatusBadge';
import TransactionModal from '../components/transactions/TransactionModal';
import Modal from '../components/common/Modal';
import { EmptyState, Spinner } from '../components/common/Feedback';
import { transactions, importsApi } from '../services/data';
import api from '../services/api';
import { inr, shortDate } from '../utils/format';

const selectCls = 'px-3 py-2 text-sm border border-app-border rounded-lg bg-white outline-none focus:border-brand-500';
const labelCls = 'block text-xs font-medium text-app-muted mb-1';

export default function Transactions() {
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';

  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
  const [type, setType] = useState('all');
  const [category, setCategory] = useState('all');
  const [categories, setCategories] = useState([]);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [importState, setImportState] = useState(null); // {step, importId, preview, mapping, file}
  const pageSize = 20;

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(t);
  }, [search]);

  // Sync debounced search when URL param changes
  useEffect(() => {
    setDebouncedSearch(initialSearch);
  }, [initialSearch]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, page_size: pageSize };
      if (debouncedSearch) params.search = debouncedSearch;
      if (type !== 'all') params.type = type;
      if (category !== 'all') params.category_id = category;
      if (from) params.date_from = from;
      if (to) params.date_to = to;
      const data = await transactions.list(params);
      setRows(data.items);
      setTotal(data.total);
      setError('');
    } catch (e) {
      setError(e.response?.data?.detail || 'Failed to load transactions.');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, type, category, from, to]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    transactions.categories().then(setCategories).catch(() => {});
  }, []);

  const handleVoiceCommandSuccess = (result) => {
    // Refresh transactions data after voice command
    load();
  };

  const submitTransaction = async (data) => {
    try {
      const payload = {
        transaction_date: data.date,
        transaction_type: data.type,
        description: data.description,
        amount: data.amount,
        payment_method: data.payment_method,
        payment_status: data.payment_status,
        category_name: data.category || undefined,
      };
      if (editing) await transactions.update(editing.id, payload);
      else await transactions.create(payload);
      load();
    } catch (e) {
      alert(e.response?.data?.detail || 'Failed to save transaction');
    }
  };

  const exportCSV = () => {
    const params = {};
    if (type !== 'all') params.type = type;
    if (from) params.date_from = from;
    if (to) params.date_to = to;
    // Download via axios to include auth header
    api.get('/api/transactions/export/csv', { params, responseType: 'blob' }).then(r => {
      const url = URL.createObjectURL(r.data);
      const a = document.createElement('a');
      a.href = url; a.download = 'transactions.csv'; a.click();
      URL.revokeObjectURL(url);
    });
  };

  // ---------- Import wizard ----------
  const handleFile = async (file) => {
    if (!file) return;
    try {
      const up = await importsApi.upload(file);
      setImportState({ step: 'mapping', importId: up.import_id, filename: up.filename, preview: null, mapping: null, columns: [], parsed: 0 });
      const pv = await importsApi.preview(up.import_id);
      setImportState(s => ({ ...s, preview: pv.preview, mapping: pv.suggested_mapping, columns: pv.columns, parsed: pv.parsed_rows }));
    } catch (e) {
      alert(e.response?.data?.detail || 'Import failed');
    }
  };

  const confirmImport = async () => {
    const s = importState;
    if (!s?.mapping?.date) { alert('Please map the date column.'); return; }
    try {
      const res = await importsApi.confirm(s.importId, {
        mapping: s.mapping,
        transaction_type: s.txType || 'auto',
        default_category: s.category || 'Bank Import',
      });
      alert(`Import complete: ${res.rows_imported} imported, ${res.rows_duplicate} duplicates skipped.`);
      setImportState(null);
      load();
    } catch (e) {
      alert(e.response?.data?.detail || 'Confirm failed');
    }
  };

  const totalPages = Math.ceil(total / pageSize);

  return (
    <MainLayout
      title="Transactions"
      subtitle="Manage income, expenses and payments"
      onVoiceCommandSuccess={handleVoiceCommandSuccess}
    >
      <Card>
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <SearchBar value={search} onChange={setSearch} placeholder="Search transactions..." className="flex-1 min-w-[200px] max-w-xs" />
          <select value={type} onChange={(e) => { setType(e.target.value); setPage(1); }} className={selectCls}>
            <option value="all">All Types</option><option value="income">Income</option><option value="expense">Expense</option>
          </select>
          <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} className={selectCls}>
            <option value="all">All Categories</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} className={selectCls} title="From date" />
          <input type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }} className={selectCls} title="To date" />
          <div className="ml-auto flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => setImportState({ step: 'upload' })}><Upload size={14} /> Import</Button>
            <Button variant="secondary" size="sm" onClick={exportCSV}><Download size={14} /> CSV</Button>
            <Button size="sm" onClick={() => { setEditing(null); setModalOpen(true); }}><Plus size={14} /> Add</Button>
          </div>
        </div>

        {error && <p className="text-sm text-danger-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-3">{error}</p>}

        {loading ? <Spinner /> : (
          <>
            <div className="overflow-x-auto -mx-5 px-5">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="text-left text-[11px] uppercase tracking-wide text-app-muted border-b border-app-border">
                    <th className="pb-2.5 font-medium">Date</th><th className="pb-2.5 font-medium">Description</th>
                    <th className="pb-2.5 font-medium">Category</th><th className="pb-2.5 font-medium">Type</th>
                    <th className="pb-2.5 font-medium text-right pr-6">Amount</th><th className="pb-2.5 font-medium">Method</th>
                    <th className="pb-2.5 font-medium">Status</th><th className="pb-2.5 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((t) => (
                    <tr key={t.id} className="border-b border-app-border/50 last:border-0 hover:bg-app-bg/50">
                      <td className="py-2.5 text-app-muted whitespace-nowrap">{shortDate(t.transaction_date)}</td>
                      <td className="py-2.5 font-medium text-app-text max-w-[220px] truncate">{t.description}{t.is_demo && <span className="ml-1 text-[9px] text-amber-600 bg-amber-50 px-1 rounded">demo</span>}</td>
                      <td className="py-2.5 text-app-muted">{t.category_name || '—'}</td>
                      <td className="py-2.5">
                        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${t.transaction_type === 'income' ? 'bg-emerald-50 text-success-600' : 'bg-red-50 text-danger-500'}`}>
                          {t.transaction_type === 'income' ? 'Income' : 'Expense'}
                        </span>
                      </td>
                      <td className={`py-2.5 text-right font-semibold whitespace-nowrap pr-6 ${t.transaction_type === 'income' ? 'text-success-600' : 'text-danger-500'}`}>
                        {t.transaction_type === 'income' ? '+' : '-'}{inr(Number(t.amount))}
                      </td>
                      <td className="py-2.5 text-app-muted">{t.payment_method}</td>
                      <td className="py-2.5"><StatusBadge status={t.payment_status} /></td>
                      <td className="py-2.5">
                        <div className="flex justify-end gap-1">
                          <button onClick={() => { setEditing(t); setModalOpen(true); }} className="p-1.5 rounded-lg text-app-muted hover:bg-blue-50 hover:text-brand-600"><Pencil size={14} /></button>
                          <button onClick={() => setDeleting(t)} className="p-1.5 rounded-lg text-app-muted hover:bg-red-50 hover:text-danger-500"><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {rows.length === 0 && <EmptyState title="No transactions found" message="Try adjusting your filters or add a new transaction." />}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-4 pt-3 border-t border-app-border/60">
                <p className="text-xs text-app-muted">{total} transactions · Page {page} of {totalPages}</p>
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Prev</Button>
                  <Button variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>Next</Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>

      <TransactionModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        initial={editing ? {
          id: editing.id, type: editing.transaction_type, amount: Number(editing.amount),
          date: editing.transaction_date, category: editing.category_name || 'Other',
          description: editing.description, payment_method: editing.payment_method,
          payment_status: editing.payment_status,
        } : {}}
        onSubmit={submitTransaction}
      />

      <Modal open={!!deleting} onClose={() => setDeleting(null)} title="Delete Transaction">
        <p className="text-sm text-app-muted">Delete "{deleting?.description}" ({inr(Number(deleting?.amount))})? This cannot be undone.</p>
        <div className="flex justify-end gap-2 mt-5">
          <Button variant="secondary" onClick={() => setDeleting(null)}>Cancel</Button>
          <Button variant="danger" onClick={async () => {
            try { await transactions.remove(deleting.id); setDeleting(null); load(); }
            catch (e) { alert(e.response?.data?.detail || 'Delete failed'); }
          }}>Delete</Button>
        </div>
      </Modal>

      {/* Import wizard */}
      <Modal open={importState?.step === 'upload'} onClose={() => setImportState(null)} title="Import Bank Statement" width="max-w-xl">
        <div className="border-2 border-dashed border-app-border rounded-xl p-8 text-center">
          <FileSpreadsheet size={32} className="mx-auto text-brand-600 mb-3" />
          <p className="text-sm font-medium text-app-text">Upload a CSV or XLSX bank statement</p>
          <p className="text-xs text-app-muted mt-1">Max 10 MB · formulas and macros are never executed</p>
          <input type="file" accept=".csv,.xlsx" className="hidden" id="import-file"
            onChange={(e) => handleFile(e.target.files[0])} />
          <label htmlFor="import-file" className="inline-block mt-4 px-4 py-2 text-sm font-medium rounded-lg bg-brand-600 text-white hover:bg-brand-500 cursor-pointer">
            Choose file
          </label>
        </div>
      </Modal>

      <Modal open={importState?.step === 'mapping'} onClose={() => setImportState(null)} title={`Import: ${importState?.filename || ''}`} width="max-w-3xl">
        {importState?.preview ? (
          <div className="space-y-4">
            <p className="text-xs text-app-muted">{importState.parsed} rows parsed. Review column mapping, then confirm.</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {['date', 'description', 'debit', 'credit', 'amount', 'reference', 'balance', 'type'].map((field) => (
                <div key={field}>
                  <label className={labelCls}>{field[0].toUpperCase() + field.slice(1)}</label>
                  <select
                    className={selectCls + ' w-full'}
                    value={importState.mapping?.[field] || ''}
                    onChange={(e) => setImportState(s => ({ ...s, mapping: { ...s.mapping, [field]: e.target.value || null } }))}
                  >
                    <option value="">— none —</option>
                    {importState.columns.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Classify rows as</label>
                <select className={selectCls + ' w-full'} value={importState.txType || 'auto'}
                  onChange={(e) => setImportState(s => ({ ...s, txType: e.target.value }))}>
                  <option value="auto">Auto (debit=expense, credit=income)</option>
                  <option value="expense">All expenses</option>
                  <option value="income">All income</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Default category</label>
                <input className={selectCls + ' w-full'} placeholder="Bank Import"
                  value={importState.category || ''}
                  onChange={(e) => setImportState(s => ({ ...s, category: e.target.value }))} />
              </div>
            </div>
            <div className="max-h-64 overflow-y-auto border border-app-border rounded-lg">
              <table className="w-full text-[12px]">
                <thead className="bg-app-bg sticky top-0">
                  <tr>
                    <th className="text-left px-3 py-2 font-medium text-app-muted">Date</th>
                    <th className="text-left px-3 py-2 font-medium text-app-muted">Description</th>
                    <th className="text-right px-3 py-2 font-medium text-app-muted">Debit</th>
                    <th className="text-right px-3 py-2 font-medium text-app-muted">Credit</th>
                  </tr>
                </thead>
                <tbody>
                  {importState.preview.map((r, i) => (
                    <tr key={i} className="border-t border-app-border/50">
                      <td className="px-3 py-1.5">{r.date ? String(r.date).slice(0, 10) : '—'}</td>
                      <td className="px-3 py-1.5 max-w-[200px] truncate">{r.description}</td>
                      <td className="px-3 py-1.5 text-right text-danger-500">{r.debit ? inr(r.debit) : ''}</td>
                      <td className="px-3 py-1.5 text-right text-success-600">{r.credit ? inr(r.credit) : ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setImportState(null)}>Cancel</Button>
              <Button onClick={confirmImport}>Confirm Import</Button>
            </div>
          </div>
        ) : <Spinner />}
      </Modal>
    </MainLayout>
  );
}
