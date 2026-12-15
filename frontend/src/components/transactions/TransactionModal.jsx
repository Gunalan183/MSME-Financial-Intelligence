import { useState } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';

const categories = ['Sales', 'Services', 'Materials', 'Purchases', 'Payroll', 'Rent', 'Utilities', 'Operations', 'Other'];
const methods = ['Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque'];
const statuses = ['completed', 'pending', 'scheduled'];

const inputCls = 'w-full px-3 py-2 text-sm border border-app-border rounded-lg outline-none focus:border-brand-500 bg-white';
const labelCls = 'block text-xs font-medium text-app-muted mb-1';

export default function TransactionModal({ open, onClose, onSubmit, initial = {} }) {
  const [form, setForm] = useState(() => ({
    type: 'expense',
    amount: '',
    date: new Date().toISOString().slice(0, 10),
    category: 'Other',
    description: '',
    payment_method: 'Cash',
    payment_status: 'completed',
    ...initial,
  }));
  const [errors, setErrors] = useState({});

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.amount || Number(form.amount) <= 0) errs.amount = 'Enter a valid amount';
    if (!form.date) errs.date = 'Date is required';
    if (!form.description.trim()) errs.description = 'Description is required';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onSubmit?.({ ...form, amount: Number(form.amount) });
    onClose?.();
  };

  return (
    <Modal open={open} onClose={onClose} title={initial.id ? 'Edit Transaction' : 'Add Transaction'}>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Type</label>
            <select value={form.type} onChange={set('type')} className={inputCls}>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Amount (₹) *</label>
            <input type="number" min="0" step="0.01" value={form.amount} onChange={set('amount')} className={inputCls} />
            {errors.amount && <p className="text-[11px] text-danger-500 mt-1">{errors.amount}</p>}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Date *</label>
            <input type="date" value={form.date} onChange={set('date')} className={inputCls} />
            {errors.date && <p className="text-[11px] text-danger-500 mt-1">{errors.date}</p>}
          </div>
          <div>
            <label className={labelCls}>Category</label>
            <select value={form.category} onChange={set('category')} className={inputCls}>
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className={labelCls}>Description *</label>
          <input value={form.description} onChange={set('description')} placeholder="e.g. Customer payment" className={inputCls} />
          {errors.description && <p className="text-[11px] text-danger-500 mt-1">{errors.description}</p>}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Payment Method</label>
            <select value={form.payment_method} onChange={set('payment_method')} className={inputCls}>
              {methods.map((m) => <option key={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>Status</label>
            <select value={form.payment_status} onChange={set('payment_status')} className={inputCls}>
              {statuses.map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">{initial.id ? 'Save Changes' : 'Add Transaction'}</Button>
        </div>
      </form>
    </Modal>
  );
}
