import { useState } from 'react';
import { X } from 'lucide-react';
import api from '../../services/api';
import AuthButton from './AuthButton';
import AuthInput from './AuthInput';

const inputWrap = 'mb-4';

export default function ForgotPassword({ onClose }) {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const requestReset = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/api/auth/forgot-password', { email });
      setToken(data.reset_token || '');
      setMsg(data.message);
      setStep(2);
    } catch {
      setError('Request failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const doReset = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/api/auth/reset-password', {
        token: token || e.target.elements.token.value,
        new_password: newPassword,
      });
      setMsg('Password updated. You can now sign in.');
      setStep(3);
    } catch {
      setError('Invalid or expired token, or password too short.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#1a0b2e]/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl p-7 border border-[#eee]">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold text-[#171717]">Reset Password</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg text-[#777] hover:bg-[#f5f0ff] hover:text-[#6A00D7]">
            <X size={18} />
          </button>
        </div>

        {step === 1 && (
          <form onSubmit={requestReset}>
            <p className="text-xs text-[#777] mb-4 leading-relaxed">
              Enter your account email. A reset token will be generated (email delivery is not configured in this deployment).
            </p>
            <AuthInput icon={undefined} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="E-mail" className={inputWrap} />
            {error && <p className="text-xs text-[#dc2626] mb-3">{error}</p>}
            <AuthButton loading={loading}>Send Reset Token</AuthButton>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={doReset}>
            {token ? (
              <p className="text-xs text-[#15803d] bg-green-50 border border-green-200 rounded-xl px-3 py-2 break-all mb-4">
                Token: {token}
              </p>
            ) : (
              <AuthInput type="text" name="token" required placeholder="Reset Token" className={inputWrap} />
            )}
            <AuthInput type="password" required minLength={6} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New Password" className={inputWrap} />
            {msg && <p className="text-xs text-[#777] mb-2">{msg}</p>}
            {error && <p className="text-xs text-[#dc2626] mb-3">{error}</p>}
            <AuthButton loading={loading}>Set New Password</AuthButton>
          </form>
        )}

        {step === 3 && (
          <div className="text-center py-2">
            <p className="text-sm text-[#15803d] font-semibold">{msg}</p>
            <button
              onClick={onClose}
              className="mt-5 w-full h-11 rounded-2xl text-xs font-extrabold tracking-[0.12em] text-white bg-gradient-to-r from-[#6A00D7] via-[#8B24E8] to-[#A64DF0] shadow-lg shadow-purple-600/30 hover:shadow-xl hover:-translate-y-0.5 transition-all"
            >
              Back to Sign In
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
