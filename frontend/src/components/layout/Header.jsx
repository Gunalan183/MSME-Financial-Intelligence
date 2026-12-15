import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, ChevronDown, Menu, Search } from 'lucide-react';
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
      <button onClick={() => { setOpen(!open); if (!open) load(); }} className="relative p-2 rounded-lg text-app-muted hover:bg-app-bg hover:text-app-text">
        <Bell size={18} />
        {unread > 0 && (
          <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-danger-500 text-white text-[9px] font-bold flex items-center justify-center">
            {unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl border border-app-border shadow-lg z-50">
          <div className="flex items-center justify-between px-4 py-3 border-b border-app-border">
            <p className="text-sm font-semibold text-app-text">Notifications</p>
            <button className="text-xs text-brand-600 font-medium" onClick={markAll}>Mark all read</button>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {items.length === 0 && <p className="text-xs text-app-muted text-center py-6">No notifications</p>}
            {items.map((n) => (
              <button key={n.id}
                onClick={async () => { if (!n.is_read) { await notificationsApi.markRead(n.id).catch(() => {}); load(); } }}
                className={`w-full text-left px-4 py-3 border-b border-app-border/60 last:border-0 ${!n.is_read ? 'bg-blue-50/40' : ''}`}>
                <div className="flex items-start gap-2">
                  <span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${!n.is_read ? 'bg-brand-600' : 'bg-transparent'}`} />
                  <div>
                    <p className="text-[13px] font-medium text-app-text">{n.title}</p>
                    <p className="text-xs text-app-muted mt-0.5">{n.message}</p>
                    <p className="text-[10px] text-app-muted/70 mt-1">{new Date(n.created_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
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

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)} className="flex items-center gap-2.5 pl-1 pr-2 py-1.5 rounded-lg hover:bg-app-bg">
        <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center text-white text-xs font-bold">
          {(user?.full_name || user?.name || 'U').split(' ').map(w => w[0]).join('').slice(0, 2)}
        </div>
        <div className="text-left hidden sm:block">
          <p className="text-[13px] font-semibold text-app-text leading-tight">{user?.full_name || user?.name}</p>
          <p className="text-[10px] text-app-muted leading-tight">{business?.business_name || business?.name}</p>
        </div>
        <ChevronDown size={14} className="text-app-muted" />
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl border border-app-border shadow-lg z-50 py-1.5">
          <button onClick={() => { setOpen(false); navigate('/settings'); }}
            className="w-full text-left px-4 py-2 text-[13px] text-app-text hover:bg-app-bg">Settings</button>
          <div className="border-t border-app-border my-1" />
          <button onClick={() => { setOpen(false); logout(); navigate('/login'); }}
            className="w-full text-left px-4 py-2 text-[13px] text-danger-500 hover:bg-red-50">Logout</button>
        </div>
      )}
    </div>
  );
}

export default function Header({ onMenuClick, onSearch, onVoiceCommand }) {
  const { business } = useAuth();
  const navigate = useNavigate();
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
    <header className="h-16 bg-white border-b border-app-border flex items-center gap-4 px-4 sm:px-6 sticky top-0 z-20">
      <button onClick={onMenuClick} className="lg:hidden p-2 rounded-lg text-app-muted hover:bg-app-bg">
        <Menu size={20} />
      </button>
      <form onSubmit={handleSubmit} className="relative flex-1 max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-app-muted" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search transactions, customers..."
          className="w-full pl-9 pr-10 py-2 text-sm bg-app-bg border border-app-border rounded-lg outline-none focus:border-brand-500 focus:bg-white transition-colors"
        />
        <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-app-muted hover:text-brand-600 hover:bg-brand-50 transition-colors">
          <Search size={14} />
        </button>
      </form>
      <div className="ml-auto flex items-center gap-1">
        <span className="hidden md:inline-flex items-center px-3 py-1.5 rounded-lg bg-blue-50 text-brand-600 text-xs font-semibold mr-2">
          {business?.business_name || business?.name}
        </span>
        <VoiceCommandButton
          onClick={handleVoiceClick}
          isListening={isVoiceListening}
        />
        <NotificationsDropdown />
        <ProfileDropdown />
      </div>
    </header>
  );
}
