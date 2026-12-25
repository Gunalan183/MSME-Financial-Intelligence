import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import StatusBadge from '../components/common/StatusBadge';
import Modal from '../components/common/Modal';
import { EmptyState, Spinner } from '../components/common/Feedback';
import { receivables, customers } from '../services/data';
import { inr, formatDate } from '../utils/format';

const inputCls = 'w-full px-3 py-2 text-sm border border-app-border rounded-lg outline-none focus:border-brand-500';
const labelCls = 'block text-xs font-medium text-app-muted mb-1';

function CustomerModal({ open, onClose, onSubmit }) {
  const [f, setF] = useState({ customer_name: '', email: '', phone: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <Modal open={open} onClose={onClose} title="Add Customer">
      <form onSubmit={async (e) => { e.preventDefault(); await onSubmit(f); onClose(); setF({ customer_name: '', email: '', phone: '' }); }} className="space-y-4">
        <div><label className={labelCls}>Customer Name *</label><input required value={f.customer_name} onChange={set('customer_name')} className={inputCls} /></div>
        <div><label className={labelCls}>Email</label><input type="email" value={f.email} onChange={set('email')} className={inputCls} /></div>
        <div><label className={labelCls}>Phone</label><input value={f.phone} onChange={set('phone')} className={inputCls} /></div>
        <div className="flex justify-end gap-2"><Button variant="secondary" type="button" onClick={onClose}>Cancel</Button><Button type="submit">Add Customer</Button></div>
      </form>
    </Modal>
  );
}

function InvoiceModal({ open, onClose, onSubmit, customerList }) {
  const [f, setF] = useState(() => ({ customer_id: '', invoice_number: '', invoice_date: new Date().toISOString().slice(0, 10), due_date: '', total_amount: '' }));
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <Modal open={open} onClose={onClose} title="Create Invoice">
      <form onSubmit={async (e) => { e.preventDefault(); await onSubmit({ ...f, customer_id: f.customer_id ? Number(f.customer_id) : null, total_amount: Number(f.total_amount) }); onClose(); }} className="space-y-4">
        <div><label className={labelCls}>Invoice Number *</label><input required value={f.invoice_number} onChange={set('invoice_number')} className={inputCls} /></div>
        <div>
          <label className={labelCls}>Customer</label>
          <select value={f.customer_id} onChange={set('customer_id')} className={inputCls}>
            <option value="">— Select or type new below —</option>
            {customerList.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div><label className={labelCls}>Or new customer name</label><input placeholder="Leave blank if selected above" className={inputCls} disabled={!!f.customer_id} /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className={labelCls}>Invoice Date</label><input type="date" value={f.invoice_date} onChange={set('invoice_date')} className={inputCls} /></div>
          <div><label className={labelCls}>Due Date *</label><input type="date" required value={f.due_date} onChange={set('due_date')} className={inputCls} /></div>
        </div>
        <div><label className={labelCls}>Total Amount (₹) *</label><input type="number" min="0" required value={f.total_amount} onChange={set('total_amount')} className={inputCls} /></div>
        <div className="flex justify-end gap-2"><Button variant="secondary" type="button" onClick={onClose}>Cancel</Button><Button type="submit">Create Invoice</Button></div>
      </form>
    </Modal>
  );
}

function PaymentModal({ open, invoice, onClose, onSubmit }) {
  const [f, setF] = useState(() => ({ amount: '', payment_date: new Date().toISOString().slice(0, 10), method: 'Bank Transfer' }));
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  if (!invoice) return null;
  return (
    <Modal open={open} onClose={onClose} title={`Record Payment — ${invoice.invoice_number}`}>
      <form onSubmit={async (e) => { e.preventDefault(); await onSubmit({ invoice_id: invoice.id, amount: Number(f.amount), payment_date: f.payment_date, method: f.method }); onClose(); }} className="space-y-4">
        <p className="text-sm text-app-muted">Pending: <b className="text-app-text">{inr(Number(invoice.pending_amount))}</b></p>
        <div><label className={labelCls}>Amount (₹) *</label><input type="number" min="0" max={Number(invoice.pending_amount)} required value={f.amount} onChange={set('amount')} className={inputCls} /></div>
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

export default function Receivables() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [customerOpen, setCustomerOpen] = useState(false);
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [paying, setPaying] = useState(null);
  const [customerList, setCustomerList] = useState([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [inv, cust] = await Promise.all([receivables.list(), customers.list()]);
      setRows(inv);
      setCustomerList(cust);
      setError('');
    } catch (e) {
      setError(e.response?.data?.detail || 'Failed to load receivables.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleVoiceCommandSuccess = (result) => {
    // Refresh receivables data after voice command
    load();
  };

  const filtered = useMemo(() => rows.filter(r =>
    !search || (r.customer_name || '').toLowerCase().includes(search.toLowerCase()) ||
    (r.invoice_number || '').toLowerCase().includes(search.toLowerCase())), [rows, search]);

  const totals = useMemo(() => ({
    outstanding: rows.reduce((s, r) => s + Number(r.pending_amount), 0),
    overdue: rows.filter(r => r.status === 'overdue').reduce((s, r) => s + Number(r.pending_amount), 0),
  }), [rows]);

  return (
    <MainLayout
      title="Receivables"
      subtitle="Track customer outstanding payments"
      onVoiceCommandSuccess={handleVoiceCommandSuccess}
    >
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
        {[
          ['Total Outstanding', inr(totals.outstanding), 'text-app-text'],
          ['Overdue Amount', inr(totals.overdue), 'text-danger-500'],
          ['Open Invoices', rows.length, 'text-app-text'],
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
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search customers or invoices..." className="w-full pl-9 pr-3 py-2 text-sm bg-app-bg border border-app-border rounded-lg outline-none focus:border-brand-500" />
          </div>
          <div className="ml-auto flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => setCustomerOpen(true)}><Plus size={14} /> Customer</Button>
            <Button size="sm" onClick={() => setInvoiceOpen(true)}><Plus size={14} /> Invoice</Button>
          </div>
        </div>

        {error && <p className="text-sm text-danger-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-3">{error}</p>}
        {loading ? <Spinner /> : (
          <div className="overflow-x-auto -mx-5 px-5">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wide text-app-muted border-b border-app-border">
                  <th className="pb-2.5 font-medium">Customer</th><th className="pb-2.5 font-medium">Invoice</th>
                  <th className="pb-2.5 font-medium text-right">Amount</th><th className="pb-2.5 font-medium text-right">Paid</th>
                  <th className="pb-2.5 font-medium text-right pr-10">Pending</th><th className="pb-2.5 font-medium pl-4">Due Date</th>
                  <th className="pb-2.5 font-medium">Status</th><th className="pb-2.5 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id} className="border-b border-app-border/50 last:border-0 hover:bg-app-bg/50">
                    <td className="py-2.5 font-medium text-app-text">{r.customer_name || '—'}</td>
                    <td className="py-2.5 text-app-muted">{r.invoice_number}</td>
                    <td className="py-2.5 text-right font-semibold">{inr(Number(r.total_amount))}</td>
                    <td className="py-2.5 text-right text-success-600">{inr(Number(r.paid_amount))}</td>
                    <td className="py-2.5 text-right font-semibold text-app-text pr-10">{inr(Number(r.pending_amount))}</td>
                    <td className="py-2.5 pl-4 text-app-muted">{formatDate(r.due_date)}</td>
                    <td className="py-2.5"><StatusBadge status={r.status} /></td>
                    <td className="py-2.5 text-right">
                      {Number(r.pending_amount) > 0 && <button onClick={() => setPaying(r)} className="text-xs font-medium text-brand-600 hover:underline">Record Payment</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && <EmptyState title="No receivables" message="Add a customer and create an invoice to get started." />}
          </div>
        )}
      </Card>

      <CustomerModal open={customerOpen} onClose={() => setCustomerOpen(false)}
        onSubmit={async (f) => { await customers.create({ customer_name: f.customer_name, email: f.email, phone: f.phone }); load(); }} />
      <InvoiceModal open={invoiceOpen} onClose={() => setInvoiceOpen(false)} customerList={customerList}
        onSubmit={async (f) => { await receivables.create(f); load(); }} />
      <PaymentModal open={!!paying} invoice={paying} onClose={() => setPaying(null)}
        onSubmit={async (f) => { await receivables.recordPayment(f); load(); }} />
    </MainLayout>
  );
}
