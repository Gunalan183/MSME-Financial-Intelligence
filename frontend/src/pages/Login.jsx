import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, X } from 'lucide-react';
import Button from '../components/common/Button';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const inputCls = 'w-full px-3 py-2.5 text-sm border border-app-border rounded-lg outline-none focus:border-brand-500 bg-white';
const labelCls = 'block text-xs font-medium text-app-muted mb-1';
const bizTypes = ['Retail', 'Wholesale', 'Manufacturing', 'Services', 'Other'];

function ForgotPassword({ onClose }) {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const requestReset = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.post('/api/auth/forgot-password', { email });
      setToken(data.reset_token || '');
      setMsg(data.message);
      setStep(2);
    } catch {
      setError('Request failed. Try again.');
    }
  };

  const doReset = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/api/auth/reset-password', { token: token || e.target.elements.token.value, new_password: newPassword });
      setMsg('Password updated. You can now sign in.');
      setStep(3);
    } catch {
      setError('Invalid or expired token, or password too short.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-navy-950/50" onClick={onClose} />
      <div className="relative w-full max-w-sm bg-white rounded-2xl shadow-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold">Reset Password</h3>
          <button onClick={onClose} className="p-1 rounded-lg text-app-muted hover:bg-app-bg"><X size={16} /></button>
        </div>
        {step === 1 && (
          <form onSubmit={requestReset} className="space-y-3">
            <p className="text-xs text-app-muted">Enter your account email. A reset token will be generated (email delivery is not configured in this deployment).</p>
            <div><label className={labelCls}>Email</label><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} /></div>
            {error && <p className="text-xs text-danger-500">{error}</p>}
            <Button type="submit" className="w-full" size="sm">Send Reset Token</Button>
          </form>
        )}
        {step === 2 && (
          <form onSubmit={doReset} className="space-y-3">
            {token && <p className="text-xs text-success-600 bg-green-50 border border-green-200 rounded-lg px-3 py-2 break-all">Token: {token}</p>}
            {!token && <div><label className={labelCls}>Reset Token</label><input name="token" required className={inputCls} /></div>}
            <div><label className={labelCls}>New Password</label><input type="password" required minLength={6} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className={inputCls} /></div>
            {msg && <p className="text-xs text-app-muted">{msg}</p>}
            {error && <p className="text-xs text-danger-500">{error}</p>}
            <Button type="submit" className="w-full" size="sm">Set New Password</Button>
          </form>
        )}
        {step === 3 && (
          <div className="text-center py-2">
            <p className="text-sm text-success-600 font-medium">{msg}</p>
            <Button size="sm" className="mt-4" onClick={onClose}>Back to Sign In</Button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Login() {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState('Retail');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'register') {
        await register({ full_name: name, email, password, business_name: businessName, business_type: businessType });
      } else {
        await login(email, password);
      }
      navigate('/');
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(typeof detail === 'string' ? detail : 'Authentication failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-app-bg flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-brand-600 flex items-center justify-center mb-3">
            <Zap size={22} className="text-white" fill="currentColor" />
          </div>
          <h1 className="text-xl font-bold text-app-text">MSME Financial Intelligence</h1>
          <p className="text-xs text-app-muted mt-1">Analyse. Forecast. Grow.</p>
        </div>

        <div className="bg-white rounded-2xl border border-app-border shadow-sm p-6">
          <div className="flex rounded-lg bg-app-bg p-1 mb-5">
            {['login', 'register'].map((m) => (
              <button key={m} onClick={() => setMode(m)}
                className={`flex-1 py-1.5 text-sm font-medium rounded-md capitalize transition-colors ${mode === m ? 'bg-white shadow-sm text-app-text' : 'text-app-muted'}`}>
                {m === 'login' ? 'Sign In' : 'Register'}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className={labelCls}>Full Name</label>
                  <input required value={name} onChange={(e) => setName(e.target.value)} className={inputCls} placeholder="Ravi Sharma" />
                </div>
                <div>
                  <label className={labelCls}>Business Name</label>
                  <input required value={businessName} onChange={(e) => setBusinessName(e.target.value)} className={inputCls} placeholder="ABC Traders" />
                </div>
                <div>
                  <label className={labelCls}>Business Type</label>
                  <select value={businessType} onChange={(e) => setBusinessType(e.target.value)} className={inputCls}>
                    {bizTypes.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
              </>
            )}
            <div>
              <label className={labelCls}>Email</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} placeholder="you@business.com" />
            </div>
            <div>
              <label className={labelCls}>Password</label>
              <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} placeholder="••••••••" />
            </div>
            {error && <p className="text-xs text-danger-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </Button>
          </form>

          {mode === 'login' && (
            <button onClick={() => setForgotOpen(true)} className="w-full text-center text-xs text-brand-600 font-medium mt-4 hover:underline">
              Forgot password?
            </button>
          )}

          <p className="text-[10px] text-app-muted text-center mt-5 leading-relaxed">
            Demo credentials: demo@abctraders.in / demo1234
          </p>
        </div>
      </div>
      {forgotOpen && <ForgotPassword onClose={() => setForgotOpen(false)} />}
    </div>
  );
}
