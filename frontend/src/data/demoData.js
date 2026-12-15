// Demo dataset for the MSME Financial Intelligence dashboard.
// All records are clearly labelled synthetic demonstration data.
// Phase 14 replaces these with live API responses.

export const DEMO_META = { isDemo: true, label: 'Demo data' };

export const demoTransactions = [
  { id: 1, date: '2025-06-24', description: 'Customer Payment', type: 'income', category: 'Sales', amount: 35000, method: 'UPI', status: 'completed' },
  { id: 2, date: '2025-06-23', description: 'Raw Material Purchase', type: 'expense', category: 'Materials', amount: 28000, method: 'Bank Transfer', status: 'completed' },
  { id: 3, date: '2025-06-22', description: 'Electricity Bill', type: 'expense', category: 'Utilities', amount: 3500, method: 'Card', status: 'completed' },
  { id: 4, date: '2025-06-21', description: 'Client Order', type: 'income', category: 'Sales', amount: 42000, method: 'Bank Transfer', status: 'completed' },
  { id: 5, date: '2025-06-20', description: 'Office Rent', type: 'expense', category: 'Rent', amount: 50000, method: 'Bank Transfer', status: 'completed' },
  { id: 6, date: '2025-06-19', description: 'Supplier Payment', type: 'expense', category: 'Purchases', amount: 65000, method: 'Bank Transfer', status: 'pending' },
  { id: 7, date: '2025-06-18', description: 'Wholesale Order', type: 'income', category: 'Sales', amount: 58000, method: 'Cheque', status: 'completed' },
  { id: 8, date: '2025-06-17', description: 'Internet & Phone', type: 'expense', category: 'Utilities', amount: 4200, method: 'Card', status: 'completed' },
  { id: 9, date: '2025-06-16', description: 'Salary - June', type: 'expense', category: 'Payroll', amount: 100000, method: 'Bank Transfer', status: 'completed' },
  { id: 10, date: '2025-06-15', description: 'Retail Sales', type: 'income', category: 'Sales', amount: 27500, method: 'UPI', status: 'completed' },
];

// Monthly cash flow series (Jan–Jun 2025), INR
export const monthlyCashFlow = [
  { month: 'Jan', income: 620000, expenses: 410000, balance: 210000 },
  { month: 'Feb', income: 680000, expenses: 450000, balance: 230000 },
  { month: 'Mar', income: 740000, expenses: 490000, balance: 250000 },
  { month: 'Apr', income: 710000, expenses: 470000, balance: 240000 },
  { month: 'May', income: 790000, expenses: 510000, balance: 280000 },
  { month: 'Jun', income: 845000, expenses: 562000, balance: 283000 },
];

export const forecastData = [
  { month: 'Jun', actual: 283000 },
  { month: 'Jul', predicted: 310000 },
  { month: 'Aug', predicted: 335000 },
  { month: 'Sep', predicted: 352000 },
];

export const kpis = {
  totalRevenue: { value: 845000, change: '+12.5%', label: 'vs last period' },
  totalExpenses: { value: 562000, change: '+8.3%', label: 'vs last period' },
  netCashFlow: { value: 283000, change: '+20.1%', label: 'vs last period' },
  receivables: { value: 175000, status: '3 overdue' },
  payables: { value: 120000, status: '2 due this week' },
};

export const healthScore = {
  score: 82,
  status: 'Healthy',
  indicators: [
    { name: 'Liquidity', status: 'good', label: 'Good' },
    { name: 'Profitability', status: 'good', label: 'Good' },
    { name: 'Cash Flow Stability', status: 'moderate', label: 'Moderate' },
    { name: 'Receivables', status: 'warning', label: 'Needs Attention' },
    { name: 'Payment Management', status: 'good', label: 'Good' },
  ],
  recommendation: 'Consider following up on overdue customer payments.',
};

export const workingCapital = {
  workingCapital: 215000,
  currentAssets: 420000,
  currentLiabilities: 205000,
  currentRatio: 2.05,
  status: 'Good',
};

export const topInsights = [
  'Cash flow is 20% higher than last period.',
  'You have 2 overdue customer payments.',
  'Expenses are rising in Utilities (+18%).',
  'Maintain at least ₹1.5L cash reserve.',
];

export const upcomingPayments = [
  { name: 'Supplier ABC Ltd', amount: 65000, due: 'Jun 28', status: 'pending' },
  { name: 'Office Rent', amount: 50000, due: 'Jun 30', status: 'pending' },
  { name: 'Salary', amount: 100000, due: 'Jul 01', status: 'scheduled' },
];

export const aiRecommendations = [
  'Reduce unnecessary operational expenses by 10–15%.',
  'Follow up on ₹1,75,000 in pending customer payments.',
  'Plan for ₹1,20,000 supplier payment due this week.',
];

export const expenseBreakdown = [
  { name: 'Materials', value: 145000, color: '#F97316' },
  { name: 'Payroll', value: 100000, color: '#2563EB' },
  { name: 'Purchases', value: 95000, color: '#7C3AED' },
  { name: 'Rent', value: 50000, color: '#14B8A6' },
  { name: 'Utilities', value: 42000, color: '#EF4444' },
  { name: 'Other', value: 130000, color: '#94A3B8' },
];

export const receivablesData = [
  { id: 1, customer: 'Sharma Traders', invoice: 'INV-1042', amount: 75000, paid: 25000, due: '2025-06-25', status: 'overdue' },
  { id: 2, customer: 'Gupta Enterprises', invoice: 'INV-1043', amount: 52000, paid: 0, due: '2025-06-30', status: 'pending' },
  { id: 3, customer: 'Mehta & Sons', invoice: 'INV-1044', amount: 48000, paid: 48000, due: '2025-06-20', status: 'paid' },
];

export const payablesData = [
  { id: 1, supplier: 'ABC Ltd', invoice: 'BILL-221', amount: 65000, paid: 0, due: '2025-06-28', status: 'pending' },
  { id: 2, supplier: 'City Properties', invoice: 'BILL-222', amount: 50000, paid: 0, due: '2025-06-30', status: 'pending' },
  { id: 3, supplier: 'National Suppliers', invoice: 'BILL-223', amount: 35000, paid: 35000, due: '2025-06-15', status: 'paid' },
];

export const notifications = [
  { id: 1, title: 'Overdue invoice', message: 'INV-1042 from Sharma Traders is overdue', time: '2h ago', unread: true, priority: 'high' },
  { id: 2, title: 'Payment due soon', message: '₹65,000 to Supplier ABC Ltd due Jun 28', time: '5h ago', unread: true, priority: 'medium' },
  { id: 3, title: 'Import complete', message: 'Bank statement imported: 142 records', time: '1d ago', unread: false, priority: 'low' },
];

export const allTransactions = [
  ...demoTransactions,
  { id: 11, date: '2025-06-14', description: 'Consulting Fee', type: 'income', category: 'Services', amount: 30000, method: 'UPI', status: 'completed' },
  { id: 12, date: '2025-06-13', description: 'Packaging Material', type: 'expense', category: 'Materials', amount: 18500, method: 'Card', status: 'completed' },
  { id: 13, date: '2025-06-12', description: 'Distributor Order', type: 'income', category: 'Sales', amount: 96000, method: 'Bank Transfer', status: 'completed' },
  { id: 14, date: '2025-06-11', description: 'Freight & Logistics', type: 'expense', category: 'Operations', amount: 12000, method: 'UPI', status: 'completed' },
  { id: 15, date: '2025-06-10', description: 'Office Supplies', type: 'expense', category: 'Operations', amount: 6800, method: 'Card', status: 'completed' },
];
