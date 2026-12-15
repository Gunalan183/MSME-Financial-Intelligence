import { useState } from 'react';
import MainLayout from '../components/layout/MainLayout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { useAuth } from '../context/AuthContext';
import { businessApi } from '../services/data';
import api from '../services/api';

const inputCls = 'w-full px-3 py-2 text-sm border border-app-border rounded-lg outline-none focus:border-brand-500 bg-white';
const labelCls = 'block text-xs font-medium text-app-muted mb-1';
const bizTypes = ['Retail', 'Wholesale', 'Manufacturing', 'Services', 'Other'];

const NOTIF_PREFS_KEY = 'msme_notif_prefs';
const defaultPrefs = {
  'Overdue invoice alerts': true,
  'Upcoming payment reminders': true,
  'Low cash balance warnings': true,
  'Weekly financial summary': false,
  'Forecast alerts': true,
};

function loadPrefs() {
  try { return { ...defaultPrefs, ...JSON.parse(localStorage.getItem(NOTIF_PREFS_KEY) || '{}') }; }
  catch { return defaultPrefs; }
}

export default function Settings() {
  const { user, business, reload, logout } = useAuth();
  const [biz, setBiz] = useState({
    business_name: business?.business_name || '',
    business_type: business?.business_type || 'Retail',
    business_email: business?.business_email || '',
    currency: business?.currency || 'INR',
  });
  const [profile, setProfile] = useState({ full_name: user?.full_name || '', email: user?.email || '' });
  const [pwd, setPwd] = useState({ current: '', next: '', confirm: '' });
  const [prefs, setPrefs] = useState(loadPrefs);
  const [saved, setSaved] = useState('');
  const [errors, setErrors] = useState({});

  const flash = (which) => { setSaved(which); setTimeout(() => setSaved(''), 2000); };
  const fail = (which, msg) => { setErrors({ ...errors, [which]: msg }); setTimeout(() => setErrors({ ...errors, [which]: '' }), 4000); };

  const saveBiz = async () => {
    try {
      await businessApi.update(biz);
      await reload();
      flash('biz');
    } catch { fail('biz', 'Failed to save business profile.'); }
  };

  const saveProfile = async () => {
    try {
      await api.patch('/api/auth/me', { full_name: profile.full_name });
      await reload();
      flash('profile');
    } catch { fail('profile', 'Failed to update profile.'); }
  };

  const savePassword = async () => {
    if (pwd.next !== pwd.confirm) return fail('pwd', 'New passwords do not match.');
    try {
      await api.post('/api/auth/change-password', { current_password: pwd.current, new_password: pwd.next });
      setPwd({ current: '', next: '', confirm: '' });
      flash('pwd');
    } catch (e) {
      fail('pwd', e.response?.data?.detail || 'Password change failed.');
    }
  };

  const savePrefs = () => {
    localStorage.setItem(NOTIF_PREFS_KEY, JSON.stringify(prefs));
    flash('notif');
  };

  return (
    <MainLayout title="Settings" subtitle="Business profile, user profile and preferences">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card title="Business Profile">
          <div className="space-y-4">
            <div><label className={labelCls}>Business Name</label><input value={biz.business_name} onChange={(e) => setBiz({ ...biz, business_name: e.target.value })} className={inputCls} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className={labelCls}>Business Type</label>
                <select value={biz.business_type} onChange={(e) => setBiz({ ...biz, business_type: e.target.value })} className={inputCls}>
                  {bizTypes.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div><label className={labelCls}>Currency</label><input value={biz.currency} disabled className={`${inputCls} bg-app-bg text-app-muted`} /></div>
            </div>
            <div><label className={labelCls}>Business Email</label><input type="email" value={biz.business_email} onChange={(e) => setBiz({ ...biz, business_email: e.target.value })} className={inputCls} /></div>
            <div className="flex items-center gap-3">
              <Button size="sm" onClick={saveBiz}>Save Business Profile</Button>
              {saved === 'biz' && <span className="text-xs text-success-600 font-medium">Saved</span>}
              {errors.biz && <span className="text-xs text-danger-500">{errors.biz}</span>}
            </div>
          </div>
        </Card>

        <Card title="User Profile">
          <div className="space-y-4">
            <div><label className={labelCls}>Full Name</label><input value={profile.full_name} onChange={(e) => setProfile({ ...profile, full_name: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Email</label><input type="email" value={profile.email} disabled className={`${inputCls} bg-app-bg text-app-muted`} /></div>
            <div><label className={labelCls}>Role</label><input value={user?.role === 'owner' ? 'Business Owner' : user?.role || 'User'} disabled className={`${inputCls} bg-app-bg text-app-muted`} /></div>
            <div className="flex items-center gap-3">
              <Button size="sm" onClick={saveProfile}>Update Profile</Button>
              {saved === 'profile' && <span className="text-xs text-success-600 font-medium">Saved</span>}
              {errors.profile && <span className="text-xs text-danger-500">{errors.profile}</span>}
            </div>
          </div>
        </Card>

        <Card title="Change Password">
          <div className="space-y-4">
            <div><label className={labelCls}>Current Password</label><input type="password" value={pwd.current} onChange={(e) => setPwd({ ...pwd, current: e.target.value })} className={inputCls} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className={labelCls}>New Password</label><input type="password" minLength={6} value={pwd.next} onChange={(e) => setPwd({ ...pwd, next: e.target.value })} className={inputCls} /></div>
              <div><label className={labelCls}>Confirm New Password</label><input type="password" minLength={6} value={pwd.confirm} onChange={(e) => setPwd({ ...pwd, confirm: e.target.value })} className={inputCls} /></div>
            </div>
            <div className="flex items-center gap-3">
              <Button size="sm" onClick={savePassword}>Change Password</Button>
              {saved === 'pwd' && <span className="text-xs text-success-600 font-medium">Password updated</span>}
              {errors.pwd && <span className="text-xs text-danger-500">{errors.pwd}</span>}
            </div>
          </div>
        </Card>

        <Card title="Notification Preferences">
          <div className="space-y-3">
            {Object.entries(prefs).map(([label, on]) => (
              <label key={label} className="flex items-center justify-between text-[13px] text-app-text cursor-pointer">
                {label}
                <input type="checkbox" checked={on} onChange={(e) => setPrefs({ ...prefs, [label]: e.target.checked })} className="w-4 h-4 accent-brand-600" />
              </label>
            ))}
            <div className="flex items-center gap-3 pt-1">
              <Button size="sm" variant="secondary" onClick={savePrefs}>Save Preferences</Button>
              {saved === 'notif' && <span className="text-xs text-success-600 font-medium">Saved</span>}
            </div>
            <p className="text-[10px] text-app-muted">Preferences are stored locally in this browser.</p>
          </div>
        </Card>

        <Card title="Security">
          <div className="space-y-3 text-[13px]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-app-text font-medium">Two-factor authentication</p>
                <p className="text-[11px] text-app-muted">Not yet available in this deployment</p>
              </div>
              <Button size="sm" variant="secondary" disabled>Enable</Button>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-app-border/60">
              <div>
                <p className="text-app-text font-medium">Active session</p>
                <p className="text-[11px] text-app-muted">This device · Web browser</p>
              </div>
              <Button size="sm" variant="danger" onClick={() => { logout(); window.location.href = '/login'; }}>Sign out</Button>
            </div>
          </div>
        </Card>
      </div>
    </MainLayout>
  );
}
