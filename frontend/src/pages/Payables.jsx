import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import StatusBadge from '../components/common/StatusBadge';
import Modal from '../components/common/Modal';
import { EmptyState, Spinner } from '../components/common/Feedback';
import { payables, suppliers } from '../services/data';
import { inr, formatDate } from '../utils/format';

const inputCls = 'w-full px-3 py-2 text-sm border border-app-border rounded-lg outline-none focus:border-brand-500';
const labelCls = 'block text-xs font-medium text-app-muted mb-1';

function SupplierModal({ open, onClose, onSubmit }) {
  const [f, setF] = useState({ supplier_name: '', email: '', phone: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <Modal open={open} onClose={onClose} title="Add Supplier">
      <form onSubmit={async (e) => { e.preventDefault(); await onSubmit(f); onClose(); setF({ supplier_name: '', email: '', phone: '' }); }} className="space-y-4">
        <div><label className={labelCls}>Supplier Name *</label><input required value={f.supplier_name} onChange={set('supplier_name')} className={inputCls} /></div>
        <div><label className={labelCls}>Email</label><input type="email" value={f.email} onChange={set('email')} className={inputCls} /></div>
        <div><label className={labelCls}>Phone</label><input value={f.phone} onChange={set('phone')} className={inputCls} /></div>
        <div className="flex justify-end gap-2"><Button variant="secondary" type="button" onClick={onClose}>Cancel</Button><Button type="submit">Add Supplier</Button></div>
      </form>
    </Modal>
  );
}

function BillModal({ open, onClose, onSubmit, supplierList }) {
  const [f, setF] = useState(() => ({ supplier_id: '', supplier_name: '', reference: '', description: '', due_date: '', amount: '' }));
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <Modal open={open} onClose={onClose} title="Add Supplier Bill">
      <form onSubmit={async (e) => { e.preventDefault(); await onSubmit({ ...f, supplier_id: f.supplier_id ? Number(f.supplier_id) : null, supplier_name: f.supplier_name || undefined, amount: Number(f.amount) }); onClose(); setF({ supplier_id: '', supplier_name: '', reference: '', description: '', due_date: '', amount: '' }); }} className="space-y-4">
        <div>
          <label className={labelCls}>Supplier</label>
          <select value={f.supplier_id} onChange={set('supplier_id')} className={inputCls}>
            <option value="">— Select existing —</option>
            {supplierList.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div><label className={labelCls}>Or new supplier name</label><input placeholder="Leave blank if selected" disabled={!!f.supplier_id} value={f.supplier_name} onChange={set('supplier_name')} className={inputCls} /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className={labelCls}>Reference / Bill #</label><input value={f.reference} onChange={set('reference')} className={inputCls} /></div>
          <div><label className={labelCls}>Due Date *</label><input type="date" required value={f.due_date} onChange={set('due_date')} className={inputCls} /></div>
        </div>
        <div><label className={labelCls}>Description</label><input value={f.description} onChange={set('description')} placeholder="e.g. Raw material supply" className={inputCls} /></div>
        <div><label className={labelCls}>Amount (₹) *</label><input type="number" min="0" required value={f.amount} onChange={set('amount')} className={inputCls} /></div>
        <div className="flex justify-end gap-2"><Button variant="secondary" type="button" onClick={onClose}>Cancel</Button><Button type="submit">Add Bill</Button></div>
      </form>
    </Modal>
  );
}

function PayModal({ open, payable, onClose, onSubmit }) {
  const [f, setF] = useState(() => ({ amount: '', payment_date: new Date().toISOString().slice(0, 10), method: 'Bank Transfer' }));
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  if (!payable) return null;
  return (
    <Modal open={open} onClose={onClose} title={`Pay — ${payable.supplier_name || payable.reference}`}>
      <form onSubmit={async (e) => { e.preventDefault(); await onSubmit({ payable_id: payable.id, amount: Number(f.amount), payment_date: f.payment_date, method: f.method }); onClose(); }} className="space-y-4">
        <p className="text-sm text-app-muted">Pending: <b className="text-app-text">{inr(Number(payable.pending_amount))}</b></p>
        <div><label className={labelCls}>Amount (₹) *</label><input type="number" min="0" max={Number(payable.pending_amount)} required value={f.amount} onChange={set('amount')} className={inputCls} /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className={labelCls}>Date</label><input type="date" value={f.payment_date} onChange={set('payment_date')} className={inputCls} /></div>
          <div><label className={labelCls}>Method</label>
            <select value={f.method} onChange={set('method')} className={inputCls}>
              {['Bank Transfer', 'UPI', 'Cash', 'Cheque', 'Card'].map(m => <option key={m}>{m}</option>)}
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-2"><Button variant="secondary" type="button" onClick={onClose}>Cancel</Button><Button type="submit">Record Payment</Button></div>
      </form>
    </Modal>
  );
}

export default function Payables() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [supplierOpen, setSupplierOpen] = useState(false);
  const [billOpen, setBillOpen] = useState(false);
  const [paying, setPaying] = useState(null);
  const [supplierList, setSupplierList] = useState([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [pay, sup] = await Promise.all([payables.list(), suppliers.list()]);
      setRows(pay);
      setSupplierList(sup);
      setError('');
    } catch (e) {
      setError(e.response?.data?.detail || 'Failed to load payables.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleVoiceCommandSuccess = (result) => {
    // Refresh payables data after voice command
    load();
  };

  const filtered = useMemo(() => rows.filter(r =>
    !search || (r.supplier_name || '').toLowerCase().includes(search.toLowerCase()) ||
    (r.reference || '').toLowerCase().includes(search.toLowerCase()) ||
    (r.description || '').toLowerCase().includes(search.toLowerCase())), [rows, search]);

  const totals = useMemo(() => ({
    outstanding: rows.reduce((s, r) => s + Number(r.pending_amount), 0),
    unpaid: rows.filter(r => r.payment_status !== 'paid').length,
  }), [rows]);

  return (
    <MainLayout
      title="Payables"
      subtitle="Manage supplier payments and bills"
      onVoiceCommandSuccess={handleVoiceCommandSuccess}
    >
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
        {[
          ['Total Payable', inr(totals.outstanding), 'text-app-text'],
          ['Unpaid Bills', totals.unpaid, 'text-amber-600'],
          ['Paid Amount', inr(rows.reduce((s, r) => s + Number(r.paid_amount), 0)), 'text-success-600'],
        ].map(([label, value, cls]) => (
          <div key={label} className="bg-white rounded-2xl border border-app-border p-4">
            <p className="text-[11px] font-medium text-app-muted uppercase tracking-wide">{label}</p>
            <p className={`text-xl font-bold mt-1 ${cls}`}>{value}</p>
          </div>
        ))}
      </div>

      <Card>
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-app-muted" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search suppliers or bills..." className="w-full pl-9 pr-3 py-2 text-sm bg-app-bg border border-app-border rounded-lg outline-none focus:border-brand-500" />
          </div>
          <div className="ml-auto flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => setSupplierOpen(true)}><Plus size={14} /> Supplier</Button>
            <Button size="sm" onClick={() => setBillOpen(true)}><Plus size={14} /> Bill</Button>
          </div>
        </div>

        {error && <p className="text-sm text-danger-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-3">{error}</p>}
        {loading ? <Spinner /> : (
          <div className="overflow-x-auto -mx-5 px-5">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wide text-app-muted border-b border-app-border">
                  <th className="pb-2.5 font-medium">Supplier</th><th className="pb-2.5 font-medium">Reference</th>
                  <th className="pb-2.5 font-medium text-right">Amount</th><th className="pb-2.5 font-medium text-right">Paid</th>
                  <th className="pb-2.5 font-medium text-right pr-6">Pending</th><th className="pb-2.5 font-medium">Due Date</th>
                  <th className="pb-2.5 font-medium">Status</th><th className="pb-2.5 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id} className="border-b border-app-border/50 last:border-0 hover:bg-app-bg/50">
                    <td className="py-2.5 font-medium text-app-text">{r.supplier_name || '—'}</td>
                    <td className="py-2.5 text-app-muted">{r.reference || r.description || '—'}</td>
                    <td className="py-2.5 text-right font-semibold">{inr(Number(r.amount))}</td>
                    <td className="py-2.5 text-right text-success-600">{inr(Number(r.paid_amount))}</td>
                    <td className="py-2.5 text-right font-semibold text-app-text pr-6">{inr(Number(r.pending_amount))}</td>
                    <td className="py-2.5 text-app-muted">{formatDate(r.due_date)}</td>
                    <td className="py-2.5"><StatusBadge status={r.payment_status} /></td>
                    <td className="py-2.5 text-right">
                      {Number(r.pending_amount) > 0 && <button onClick={() => setPaying(r)} className="text-xs font-medium text-brand-600 hover:underline">Record Payment</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && <EmptyState title="No payables" message="Add a supplier and bill to get started." />}
          </div>
        )}
      </Card>

      <SupplierModal open={supplierOpen} onClose={() => setSupplierOpen(false)}
        onSubmit={async (f) => { await suppliers.create({ supplier_name: f.supplier_name, email: f.email, phone: f.phone }); load(); }} />
      <BillModal open={billOpen} onClose={() => setBillOpen(false)} supplierList={supplierList}
        onSubmit={async (f) => { await payables.create(f); load(); }} />
      <PayModal open={!!paying} payable={paying} onClose={() => setPaying(null)}
        onSubmit={async (f) => { await payables.pay(f.payable_id, f); load(); }} />
    </MainLayout>
  );
}
