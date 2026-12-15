import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, ArrowLeftRight, HandCoins, CreditCard, LineChart,
  TrendingUp, Wallet, HeartPulse, Sparkles, FileText, Settings, LogOut,
  ChartCandlestick, Zap, X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/receivables', label: 'Receivables', icon: HandCoins },
  { to: '/payables', label: 'Payables', icon: CreditCard },
  { to: '/cash-flow', label: 'Cash Flow Analytics', icon: ChartCandlestick },
  { to: '/forecasting', label: 'Forecasting', icon: TrendingUp },
  { to: '/working-capital', label: 'Working Capital', icon: Wallet },
  { to: '/financial-health', label: 'Financial Health', icon: HeartPulse },
  { to: '/insights', label: 'AI Insights', icon: Sparkles },
  { to: '/reports', label: 'Reports', icon: FileText },
  { to: '/settings', label: 'Settings', icon: Settings },
];

function Logo() {
  return (
    <div className="flex items-center gap-2.5 px-5 pt-6 pb-5">
      <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center shrink-0">
        <Zap size={18} className="text-white" fill="currentColor" />
      </div>
      <div className="min-w-0">
        <p className="text-white font-bold text-[13px] leading-tight truncate">MSME Financial</p>
        <p className="text-white/50 text-[10px] leading-tight">Intelligence</p>
        <p className="text-brand-400 text-[9px] mt-0.5">Analyse. Forecast. Grow.</p>
      </div>
    </div>
  );
}

export default function Sidebar({ open, onClose }) {
  const { user, business, logout } = useAuth();
  const location = useLocation();

  return (
    <>
      {/* Mobile backdrop */}
      {open && <div className="fixed inset-0 bg-navy-950/60 z-30 lg:hidden" onClick={onClose} />}

      <aside
        className={`fixed lg:sticky top-0 z-40 h-screen w-[230px] shrink-0 bg-navy-950 flex flex-col transition-transform duration-300
          ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
      >
        <div className="flex items-start justify-between">
          <Logo />
          <button onClick={onClose} className="lg:hidden p-2 text-white/60 mt-5 mr-3">
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 space-y-0.5 mt-2">
          {navItems.map(({ to, label, icon: Icon, end }) => {
            const active = end ? location.pathname === '/' : location.pathname.startsWith(to);
            return (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={onClose}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors
                  ${active ? 'bg-brand-600 text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'}`}
              >
                <Icon size={17} className={active ? 'text-white' : 'text-white/50'} />
                {label}
              </NavLink>
            );
          })}
        </nav>

        {/* Upgrade card */}
        <div className="mx-3 mb-3 p-4 rounded-xl bg-gradient-to-br from-navy-800 to-navy-900 border border-white/10">
          <p className="text-white text-[13px] font-semibold">Upgrade to Pro</p>
          <p className="text-white/50 text-[11px] mt-1 leading-snug">
            Unlock advanced insights and integrations.
          </p>
          <button className="mt-3 w-full py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold transition-colors">
            Upgrade now
          </button>
        </div>

        <div className="border-t border-white/10 p-3">
          <div className="flex items-center gap-3 px-2 py-1.5">
            <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center text-white text-xs font-bold">
              {(user?.name || 'U').split(' ').map(w => w[0]).join('').slice(0, 2)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-xs font-medium truncate">{user?.name}</p>
              <p className="text-white/40 text-[10px] truncate">{business?.name}</p>
            </div>
            <button onClick={logout} title="Logout" className="p-1.5 rounded-lg text-white/50 hover:text-white hover:bg-white/10">
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
