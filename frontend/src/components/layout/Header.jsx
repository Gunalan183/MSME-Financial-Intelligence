import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, ChevronDown, Menu, Search, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { notificationsApi } from '../../services/data';
import VoiceCommandButton from '../voice/VoiceCommandButton';

function NotificationsDropdown() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const ref = useRef(null);
  const unread = items.filter((n) => !n.is_read).length;

  const load = () => notificationsApi.list().then(setItems).catch(() => {});
  useEffect(() => { load(); const t = setInterval(load, 60000); return () => clearInterval(t); }, []);

  useEffect(() => {
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const markAll = async () => {
    await notificationsApi.markAllRead().catch(() => {});
    load();
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => { setOpen(!open); if (!open) load(); }}
        className="relative p-2.5 rounded-xl text-app-muted hover:bg-app-bg hover:text-app-text transition-all duration-200 group"
        title="Notifications"
      >
        <Bell size={20} className="group-hover:scale-110 transition-transform" />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1.5 rounded-full bg-gradient-to-r from-red-500 to-red-600 text-white text-[10px] font-bold flex items-center justify-center shadow-lg shadow-red-500/30 animate-pulse">
            {unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-app-border shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-app-border bg-gradient-to-r from-app-bg to-white">
            <div className="flex items-center gap-2">
              <Bell size={16} className="text-brand-600" />
              <p className="text-sm font-bold text-app-text">Notifications</p>
              {unread > 0 && (
                <span className="px-2 py-0.5 text-[10px] font-bold bg-red-100 text-red-600 rounded-full">
                  {unread} new
                </span>
              )}
            </div>
            <button
              className="text-xs text-brand-600 font-semibold hover:text-brand-700 transition-colors"
              onClick={markAll}
            >
              Mark all read
            </button>
          </div>

          {/* Notifications List */}
          <div className="max-h-96 overflow-y-auto">
            {items.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-app-bg flex items-center justify-center">
                  <Bell size={24} className="text-app-muted" />
                </div>
                <p className="text-sm text-app-muted">No notifications</p>
                <p className="text-xs text-app-muted/70 mt-1">You're all caught up!</p>
              </div>
            ) : (
              items.map((n, idx) => (
                <button
                  key={n.id}
                  onClick={async () => {
                    if (!n.is_read) {
                      await notificationsApi.markRead(n.id).catch(() => {});
                      load();
                    }
                  }}
                  className={`w-full text-left px-5 py-4 border-b border-app-border/60 last:border-0 transition-colors hover:bg-app-bg/50 ${
                    !n.is_read ? 'bg-blue-50/40' : ''
                  } ${idx === 0 ? 'animate-in fade-in slide-in-from-top-1' : ''}`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`mt-1.5 w-2.5 h-2.5 rounded-full shrink-0 ${
                      !n.is_read ? 'bg-brand-600 animate-pulse' : 'bg-transparent'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-semibold text-app-text leading-tight mb-1">
                        {n.title}
                      </p>
                      <p className="text-xs text-app-muted leading-relaxed mb-2">
                        {n.message}
                      </p>
                      <p className="text-[10px] text-app-muted/70 font-medium">
                        {new Date(n.created_at).toLocaleString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>

          {/* Footer */}
          {items.length > 0 && (
            <div className="px-5 py-3 border-t border-app-border bg-app-bg/50">
              <button className="w-full text-xs font-semibold text-brand-600 hover:text-brand-700 transition-colors">
                View all notifications
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ProfileDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();
  const { user, business, logout } = useAuth();

  useEffect(() => {
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const initials = (user?.full_name || user?.name || 'U')
    .split(' ')
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-3 pl-2 pr-3 py-2 rounded-xl hover:bg-app-bg transition-all duration-200 group"
      >
        {/* Avatar with gradient */}
        <div className="relative">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-600 to-purple-600 flex items-center justify-center text-white text-sm font-bold shadow-lg shadow-brand-500/30 group-hover:scale-105 transition-transform">
            {initials}
          </div>
          <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white" />
        </div>

        {/* User Info */}
        <div className="text-left hidden md:block">
          <p className="text-[13px] font-bold text-app-text leading-tight group-hover:text-brand-600 transition-colors">
            {user?.full_name || user?.name}
          </p>
          <p className="text-[10px] text-app-muted leading-tight font-medium">
            {business?.business_name || business?.name}
          </p>
        </div>

        <ChevronDown
          size={16}
          className={`text-app-muted transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-app-border shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          {/* User Info Header */}
          <div className="px-4 py-4 border-b border-app-border bg-gradient-to-r from-app-bg to-white">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-600 to-purple-600 flex items-center justify-center text-white text-sm font-bold">
                {initials}
              </div>
              <div>
                <p className="text-sm font-bold text-app-text">{user?.full_name || user?.name}</p>
                <p className="text-xs text-app-muted">{user?.email}</p>
              </div>
            </div>
          </div>

          {/* Menu Items */}
          <div className="py-2">
            <button
              onClick={() => { setOpen(false); navigate('/settings'); }}
              className="w-full text-left px-4 py-2.5 text-[13px] text-app-text hover:bg-app-bg flex items-center gap-3 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Settings
            </button>

            <button
              onClick={() => { setOpen(false); navigate('/profile'); }}
              className="w-full text-left px-4 py-2.5 text-[13px] text-app-text hover:bg-app-bg flex items-center gap-3 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Profile
            </button>
          </div>

          {/* Logout */}
          <div className="border-t border-app-border py-2">
            <button
              onClick={() => { setOpen(false); logout(); navigate('/login'); }}
              className="w-full text-left px-4 py-2.5 text-[13px] text-red-600 hover:bg-red-50 flex items-center gap-3 transition-colors font-medium"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const PAGE_TITLES = {
  '/': 'Dashboard',
  '/transactions': 'Transactions',
  '/receivables': 'Receivables',
  '/payables': 'Payables',
  '/cash-flow': 'Cash Flow Analytics',
  '/forecasting': 'Forecasting',
  '/working-capital': 'Working Capital',
  '/financial-health': 'Financial Health',
  '/insights': 'AI Insights',
  '/reports': 'Reports',
  '/settings': 'Settings',
};

export default function Header({ onMenuClick, onSearch, onVoiceCommand }) {
  const { business } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const pageTitle = PAGE_TITLES[location.pathname] || 'Dashboard';
  const [q, setQ] = useState('');
  const [isVoiceListening, setIsVoiceListening] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (q.trim()) {
      navigate(`/transactions?search=${encodeURIComponent(q.trim())}`);
    }
  };

  const handleVoiceClick = () => {
    if (onVoiceCommand) {
      onVoiceCommand();
    }
  };

  return (
    <header className="h-18 bg-white/80 backdrop-blur-xl border-b border-app-border/50 flex items-center gap-4 px-4 sm:px-6 sticky top-0 z-20 shadow-sm">
      {/* Mobile Menu Button */}
      <button
        onClick={onMenuClick}
        className="lg:hidden p-2.5 rounded-xl text-app-muted hover:bg-app-bg hover:text-app-text transition-all duration-200"
      >
        <Menu size={20} />
      </button>

      {/* Current Page Title */}
      <div className="hidden sm:flex items-center gap-2.5 min-w-0">
        <div className="w-1 h-6 rounded-full bg-gradient-to-b from-brand-500 to-purple-600" />
        <div className="min-w-0">
          <h1 className="text-[15px] font-bold text-app-text leading-tight truncate">
            {pageTitle}
          </h1>
          <p className="text-[10px] text-app-muted font-medium leading-tight truncate">
            {business?.business_name || business?.name || 'MSME Finance'}
          </p>
        </div>
      </div>

      {/* Search Bar - Enhanced with background layer */}
      <div className="relative flex-1 max-w-lg">
        {/* Background layer with gradient */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-50/80 via-indigo-50/60 to-purple-50/80 rounded-xl blur-sm" />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-500/5 to-purple-500/5 rounded-xl" />

        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search size={18} className="text-brand-600" />
          </div>
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit(e)}
            placeholder="Search transactions, customers, reports..."
            className="w-full pl-11 pr-12 py-2.5 text-sm bg-white/90 backdrop-blur-sm border border-brand-200/50 rounded-xl outline-none focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/10 transition-all duration-200 placeholder:text-app-muted/60 shadow-sm"
          />
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center gap-2">
            <kbd className="hidden sm:inline-flex items-center px-2 py-1 text-[10px] font-bold text-app-muted bg-white/80 border border-app-border/50 rounded-md shadow-sm backdrop-blur-sm">
              ⌘K
            </kbd>
            <button
              type="submit"
              onClick={handleSubmit}
              className="p-1.5 rounded-lg text-app-muted hover:text-brand-600 hover:bg-brand-50 transition-all duration-200"
            >
              <Search size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Right Section */}
      <div className="ml-auto flex items-center gap-2">
        {/* Business Badge - Enhanced */}
        <div className="hidden lg:flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/50 mr-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-bold text-brand-700">
            {business?.business_name || business?.name}
          </span>
          <Sparkles size={12} className="text-brand-500" />
        </div>

        {/* Voice Command Button */}
        <VoiceCommandButton
          onClick={handleVoiceClick}
          isListening={isVoiceListening}
        />

        {/* Notifications */}
        <NotificationsDropdown />

        {/* Profile */}
        <ProfileDropdown />
      </div>
    </header>
  );
}
