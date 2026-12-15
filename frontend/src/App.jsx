import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Spinner } from './components/common/Feedback';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Receivables from './pages/Receivables';
import Payables from './pages/Payables';
import CashFlowAnalytics from './pages/CashFlowAnalytics';
import Forecasting from './pages/Forecasting';
import WorkingCapitalPage from './pages/WorkingCapitalPage';
import FinancialHealthPage from './pages/FinancialHealthPage';
import AIInsights from './pages/AIInsights';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Login from './pages/Login';
import Register from './pages/Register';

function ProtectedRoutes() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50">
        <Spinner />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;

  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/transactions" element={<Transactions />} />
      <Route path="/receivables" element={<Receivables />} />
      <Route path="/payables" element={<Payables />} />
      <Route path="/cash-flow" element={<CashFlowAnalytics />} />
      <Route path="/forecasting" element={<Forecasting />} />
      <Route path="/working-capital" element={<WorkingCapitalPage />} />
      <Route path="/financial-health" element={<FinancialHealthPage />} />
      <Route path="/insights" element={<AIInsights />} />
      <Route path="/reports" element={<Reports />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/*" element={<ProtectedRoutes />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
