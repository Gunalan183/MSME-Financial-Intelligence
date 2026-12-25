import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Plus, Download, Upload, Pencil, Trash2, FileSpreadsheet,
  ArrowDownLeft, ArrowUpRight, Receipt, X, Filter,
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import StatusBadge from '../components/common/StatusBadge';
import TransactionModal from '../components/transactions/TransactionModal';
import Modal from '../components/common/Modal';
import { EmptyState, Spinner } from '../components/common/Feedback';
import { transactions, importsApi } from '../services/data';
import api from '../services/api';
import { inr, shortDate } from '../utils/format';

const selectCls = 'px-3 py-2 text-sm border border-app-border rounded-lg bg-white outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all';
const labelCls = 'block text-xs font-medium text-app-muted mb-1';

function TypePill({ active, onClick, icon: Icon, label, tone }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[13px] font-semibold transition-all duration-200 ${
        active
          ? tone
          : 'bg-white text-app-muted border border-app-border hover:border-app-border hover:text-app-text hover:shadow-sm'
      }`}
    >
      <Icon size={14} />
      {label}
    </button>
  );
}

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

  const clearFilters = () => {
    setSearch(''); setDebouncedSearch(''); setType('all'); setCategory('all');
    setFrom(''); setTo(''); setPage(1);
  };

  const hasFilters = search || type !== 'all' || category !== 'all' || from || to;

  const totals = useMemo(() => {
    let income = 0, expense = 0;
    for (const t of rows) {
      const amt = Number(t.amount) || 0;
      if (t.transaction_type === 'income') income += amt; else expense += amt;
    }
    return { income, expense, net: income - expense, count: rows.length };
  }, [rows]);

  const totalPages = Math.ceil(total / pageSize);

  return (
    <MainLayout
      title="Transactions"
      subtitle="Manage income, expenses and payments"
      onVoiceCommandSuccess={handleVoiceCommandSuccess}
    >
      {/* Toolbar */}
      <Card className="mb-5">
        <div className="flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 text-app-muted" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search description or reference..."
              className="w-full pl-10 pr-9 py-2.5 text-sm bg-app-bg/60 border border-app-border rounded-xl outline-none focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/10 transition-all placeholder:text-app-muted/60"
            />
            {search && (
              <button
                onClick={() => { setSearch(''); setPage(1); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-app-muted hover:text-app-text"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Type segmented control */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-app-bg/70 border border-app-border/60">
            <TypePill
              active={type === 'all'} onClick={() => { setType('all'); setPage(1); }}
              icon={Receipt} label="All"
              tone="bg-white text-app-text shadow-sm border border-app-border"
            />
            <TypePill
              active={type === 'income'} onClick={() => { setType('income'); setPage(1); }}
              icon={ArrowDownLeft} label="Income"
              tone="bg-emerald-500 text-white shadow-md shadow-emerald-500/30"
            />
            <TypePill
              active={type === 'expense'} onClick={() => { setType('expense'); setPage(1); }}
              icon={ArrowUpRight} label="Expense"
              tone="bg-red-500 text-white shadow-md shadow-red-500/30"
            />
          </div>

          {/* Filters */}
          <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} className={selectCls + ' rounded-xl'}>
            <option value="all">All Categories</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} className={selectCls + ' rounded-xl'} title="From date" />
          <input type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }} className={selectCls + ' rounded-xl'} title="To date" />

          {hasFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-app-muted hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
            >
              <Filter size={13} /> Clear
            </button>
          )}

          {/* Actions */}
          <div className="ml-auto flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => setImportState({ step: 'upload' })} className="rounded-xl">
              <Upload size={14} /> Import
            </Button>
            <Button variant="secondary" size="sm" onClick={exportCSV} className="rounded-xl">
              <Download size={14} /> Export
            </Button>
            <button
              onClick={() => { setEditing(null); setModalOpen(true); }}
              className="flex items-center gap-1.5 px-4 py-2 text-sm font-bold text-white rounded-xl bg-gradient-to-r from-brand-600 to-purple-600 hover:from-brand-700 hover:to-purple-700 shadow-lg shadow-brand-500/25 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200"
            >
              <Plus size={15} /> Add Transaction
            </button>
          </div>
        </div>
      </Card>

      {/* Summary strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {[
          { label: 'Transactions', value: total, icon: Receipt, cls: 'from-slate-500 to-slate-600' },
          { label: 'Income', value: inr(totals.income), icon: ArrowDownLeft, cls: 'from-emerald-500 to-emerald-600' },
          { label: 'Expenses', value: inr(totals.expense), icon: ArrowUpRight, cls: 'from-red-500 to-red-600' },
          { label: 'Net', value: inr(totals.net), icon: Filter, cls: totals.net >= 0 ? 'from-blue-500 to-indigo-600' : 'from-orange-500 to-red-500' },
        ].map(({ label, value, icon: Icon, cls }) => (
          <div key={label} className="flex items-center gap-3 bg-white rounded-xl border border-app-border/60 px-4 py-3 shadow-sm">
            <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${cls} flex items-center justify-center shrink-0`}>
              <Icon size={16} className="text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold text-app-muted uppercase tracking-wider">{label}</p>
              <p className="text-sm font-bold text-app-text truncate">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <Card>
        {error && (
          <p className="text-sm text-danger-500 bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-4">{error}</p>
        )}

        {loading ? <Spinner /> : (
          <>
            <div className="overflow-x-auto -mx-6 px-6">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="text-left text-[10px] uppercase tracking-widest text-app-muted/80 border-b border-app-border bg-app-bg/40">
                    <th className="pb-3 font-bold pl-3">Date</th>
                    <th className="pb-3 font-bold">Description</th>
                    <th className="pb-3 font-bold">Category</th>
                    <th className="pb-3 font-bold">Type</th>
                    <th className="pb-3 font-bold text-right pr-10">Amount</th>
                    <th className="pb-3 font-bold pl-4">Method</th>
                    <th className="pb-3 font-bold">Status</th>
                    <th className="pb-3 font-bold text-right pr-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((t) => {
                    const isIncome = t.transaction_type === 'income';
                    return (
                      <tr key={t.id} className="border-b border-app-border/40 last:border-0 hover:bg-brand-50/40 transition-colors group">
                        <td className="py-3 pl-3 text-app-muted whitespace-nowrap text-xs font-medium">{shortDate(t.transaction_date)}</td>
                        <td className="py-3 font-semibold text-app-text max-w-[240px]">
                          <span className="block truncate group-hover:text-brand-700 transition-colors">{t.description}</span>
                          {t.is_demo && (
                            <span className="inline-block mt-0.5 text-[9px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded-full">demo</span>
                          )}
                        </td>
                        <td className="py-3">
                          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-app-bg text-app-muted border border-app-border/60">
                            {t.category_name || '—'}
                          </span>
                        </td>
                        <td className="py-3">
                          <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full ${
                            isIncome ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-600 border border-red-200'
                          }`}>
                            {isIncome ? <ArrowDownLeft size={11} /> : <ArrowUpRight size={11} />}
                            {isIncome ? 'Income' : 'Expense'}
                          </span>
                        </td>
                        <td className={`py-3 text-right font-bold whitespace-nowrap pr-10 ${isIncome ? 'text-emerald-600' : 'text-red-600'}`}>
                          {isIncome ? '+' : '-'}{inr(Number(t.amount))}
                        </td>
                        <td className="py-3 pl-4 text-app-muted text-xs">{t.payment_method}</td>
                        <td className="py-3"><StatusBadge status={t.payment_status} /></td>
                        <td className="py-3 pr-3">
                          <div className="flex justify-end gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => { setEditing(t); setModalOpen(true); }}
                              title="Edit"
                              className="p-2 rounded-lg text-app-muted hover:bg-blue-50 hover:text-brand-600 transition-colors"
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              onClick={() => setDeleting(t)}
                              title="Delete"
                              className="p-2 rounded-lg text-app-muted hover:bg-red-50 hover:text-red-600 transition-colors"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {rows.length === 0 && (
                <EmptyState
                  title="No transactions found"
                  message="Try adjusting your filters or add a new transaction."
                  action={
                    <Button size="sm" onClick={() => { setEditing(null); setModalOpen(true); }}>
                      <Plus size={14} /> Add Transaction
                    </Button>
                  }
                />
              )}
            </div>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 mt-5 pt-4 border-t border-app-border/60">
              <p className="text-xs text-app-muted font-medium">
                Showing <span className="font-bold text-app-text">{rows.length}</span> of{' '}
                <span className="font-bold text-app-text">{total}</span> transactions
                {totalPages > 1 && <> · Page {page} of {totalPages}</>}
              </p>
              {totalPages > 1 && (
                <div className="flex items-center gap-2">
                  <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="rounded-xl">
                    ← Prev
                  </Button>
                  {/* Page numbers */}
                  <div className="hidden sm:flex items-center gap-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let p;
                      if (totalPages <= 5) p = i + 1;
                      else if (page <= 3) p = i + 1;
                      else if (page >= totalPages - 2) p = totalPages - 4 + i;
                      else p = page - 2 + i;
                      return (
                        <button
                          key={p}
                          onClick={() => setPage(p)}
                          className={`w-8 h-8 rounded-lg text-xs font-bold transition-colors ${
                            p === page
                              ? 'bg-brand-600 text-white shadow-md shadow-brand-500/30'
                              : 'text-app-muted hover:bg-app-bg'
                          }`}
                        >
                          {p}
                        </button>
                      );
                    })}
                  </div>
                  <Button variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="rounded-xl">
                    Next →
                  </Button>
                </div>
              )}
            </div>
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
        <div className="border-2 border-dashed border-app-border rounded-2xl p-8 text-center hover:border-brand-400 hover:bg-brand-50/30 transition-colors">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center mb-4 shadow-lg shadow-blue-500/30">
            <FileSpreadsheet size={26} className="text-white" />
          </div>
          <p className="text-sm font-bold text-app-text">Upload a CSV or XLSX bank statement</p>
          <p className="text-xs text-app-muted mt-1">Max 10 MB · formulas and macros are never executed</p>
          <input type="file" accept=".csv,.xlsx" className="hidden" id="import-file"
            onChange={(e) => handleFile(e.target.files[0])} />
          <label htmlFor="import-file" className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 text-sm font-bold rounded-xl bg-gradient-to-r from-brand-600 to-purple-600 text-white hover:from-brand-700 hover:to-purple-700 shadow-lg shadow-brand-500/25 cursor-pointer transition-all">
            <Upload size={15} /> Choose file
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
                    className={selectCls + ' w-full rounded-xl'}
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
                <select className={selectCls + ' w-full rounded-xl'} value={importState.txType || 'auto'}
                  onChange={(e) => setImportState(s => ({ ...s, txType: e.target.value }))}>
                  <option value="auto">Auto (debit=expense, credit=income)</option>
                  <option value="expense">All expenses</option>
                  <option value="income">All income</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Default category</label>
                <input className={selectCls + ' w-full rounded-xl'} placeholder="Bank Import"
                  value={importState.category || ''}
                  onChange={(e) => setImportState(s => ({ ...s, category: e.target.value }))} />
              </div>
            </div>
            <div className="max-h-64 overflow-y-auto border border-app-border rounded-xl">
              <table className="w-full text-[12px]">
                <thead className="bg-app-bg sticky top-0">
                  <tr>
                    <th className="text-left px-3 py-2 font-bold text-app-muted">Date</th>
                    <th className="text-left px-3 py-2 font-bold text-app-muted">Description</th>
                    <th className="text-right px-3 py-2 font-bold text-app-muted">Debit</th>
                    <th className="text-right px-3 py-2 font-bold text-app-muted">Credit</th>
                  </tr>
                </thead>
                <tbody>
                  {importState.preview.map((r, i) => (
                    <tr key={i} className="border-t border-app-border/50">
                      <td className="px-3 py-1.5">{r.date ? String(r.date).slice(0, 10) : '—'}</td>
                      <td className="px-3 py-1.5 max-w-[200px] truncate">{r.description}</td>
                      <td className="px-3 py-1.5 text-right text-red-600">{r.debit ? inr(r.debit) : ''}</td>
                      <td className="px-3 py-1.5 text-right text-emerald-600">{r.credit ? inr(r.credit) : ''}</td>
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
