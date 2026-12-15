import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, AreaChart, Area,
} from 'recharts';
import { inrCompact } from '../../utils/format';

const tooltipStyle = {
  borderRadius: 10,
  border: '1px solid #e5eaf2',
  fontSize: 12,
  boxShadow: '0 4px 12px rgba(16,29,53,0.08)',
};

export function CashFlowChart({ data = [] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={data} margin={{ top: 5, right: 12, left: -8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#eef2f8" vertical={false} />
        <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={inrCompact} width={56} />
        <Tooltip formatter={(v) => inrCompact(v)} contentStyle={tooltipStyle} />
        <Legend wrapperStyle={{ fontSize: 12 }} iconType="circle" iconSize={8} />
        <Line type="monotone" dataKey="income" name="Income" stroke="#16A34A" strokeWidth={2.5} dot={{ r: 4, fill: '#16A34A', strokeWidth: 0 }} activeDot={{ r: 6 }} connectNulls />
        <Line type="monotone" dataKey="expenses" name="Expenses" stroke="#F97316" strokeWidth={2.5} dot={{ r: 4, fill: '#F97316', strokeWidth: 0 }} activeDot={{ r: 6 }} connectNulls />
        <Line type="monotone" dataKey="balance" name="Cash Balance" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 4, fill: '#2563EB', strokeWidth: 0 }} activeDot={{ r: 6 }} connectNulls />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function ForecastChart({ data = [] }) {
  return (
    <ResponsiveContainer width="100%" height={180}>
      <AreaChart data={data} margin={{ top: 5, right: 8, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2563EB" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#2563EB" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#eef2f8" vertical={false} />
        <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={inrCompact} width={52} />
        <Tooltip formatter={(v) => inrCompact(v)} contentStyle={tooltipStyle} />
        <Area type="monotone" dataKey="actual" name="Actual" stroke="#16A34A" strokeWidth={2} fill="none" dot={{ r: 3 }} connectNulls />
        <Area type="monotone" dataKey="predicted" name="Predicted" stroke="#2563EB" strokeWidth={2.5} fill="url(#forecastGrad)" dot={{ r: 3, fill: '#2563EB', strokeWidth: 0 }} connectNulls />
      </AreaChart>
    </ResponsiveContainer>
  );
}
