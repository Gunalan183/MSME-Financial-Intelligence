import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, ShieldCheck, BarChart3, Zap, Check } from 'lucide-react';
import AuthLayout from '../components/auth/AuthLayout';
import AuthInput from '../components/auth/AuthInput';
import AuthButton from '../components/auth/AuthButton';
import ForgotPassword from '../components/auth/ForgotPassword';
import { useAuth } from '../context/AuthContext';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const trustPoints = [
  { icon: ShieldCheck, text: 'Bank-grade security' },
  { icon: BarChart3, text: 'Real-time analytics' },
  { icon: Zap, text: 'AI-powered insights' },
];

function AuthCheckbox({ checked, onChange, label }) {
  return (
    <label className="flex items-center gap-2.5 cursor-pointer select-none">
      <input type="checkbox" className="sr-only" checked={checked} onChange={onChange} />
      <span className={`w-[18px] h-[18px] rounded-md border-2 flex items-center justify-center transition-all duration-200 ${
        checked
          ? 'bg-gradient-to-br from-[#6A00D7] to-[#8B24E8] border-transparent'
          : 'bg-white border-slate-300'
      }`}>
        {checked && <Check size={11} className="text-white" strokeWidth={3.5} />}
      </span>
      <span className="text-[13px] text-slate-600">{label}</span>
    </label>
  );
}

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!email.trim()) errs.email = 'Email is required';
    else if (!EMAIL_RE.test(email)) errs.email = 'Enter a valid email address';
    if (!password) errs.password = 'Password is required';
    setErrors(errs);
    setFormError('');
    if (Object.keys(errs).length) return;

    setLoading(true);
    try {
      await login(email.trim(), password, rememberMe);
      navigate('/');
    } catch (err) {
      const detail = err.response?.data?.detail;
      setFormError(typeof detail === 'string' ? detail : 'Authentication failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome Back!"
      description="Manage your business finances, monitor cash flow, and make smarter financial decisions with our intelligent financial analytics platform."
    >
      <div>
        {/* Heading */}
        <div className="mb-8">
          <h1 className="text-4xl font-extrabold tracking-tight">
            <span className="bg-gradient-to-r from-[#6A00D7] via-[#8B24E8] to-[#A64DF0] bg-clip-text text-transparent">
              Hello!
            </span>
          </h1>
          <p className="text-[15px] text-slate-500 mt-2">Sign in to your account to continue</p>
        </div>

        <form onSubmit={submit} noValidate>
          <AuthInput
            icon={Mail}
            type="email"
            placeholder="E-mail"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
            className="mb-4"
          />
          <AuthInput
            icon={Lock}
            type="password"
            placeholder="Password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            className="mb-5"
          />

          <div className="flex items-center justify-between mb-7 px-1">
            <AuthCheckbox checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} label="Remember Me" />
            <button
              type="button"
              className="text-[13px] font-semibold text-[#6A00D7] hover:text-[#8B24E8] transition-colors"
              onClick={() => setForgotOpen(true)}
            >
              Forgot Password?
            </button>
          </div>

          {formError && (
            <div className="flex items-center gap-2.5 text-xs text-red-600 bg-red-50 border border-red-200 rounded-2xl px-4 py-3 mb-4 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
              {formError}
            </div>
          )}

          <AuthButton loading={loading}>SIGN IN</AuthButton>
        </form>

        {/* Trust points */}
        <div className="grid grid-cols-3 gap-2 mt-8 mb-7">
          {trustPoints.map(({ icon: Icon, text }) => (
            <div key={text} className="flex flex-col items-center gap-1.5 text-center px-1">
              <div className="w-9 h-9 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center">
                <Icon size={15} className="text-[#6A00D7]" />
              </div>
              <span className="text-[10px] font-medium text-slate-500 leading-tight">{text}</span>
            </div>
          ))}
        </div>

        <p className="text-center text-[13px] text-slate-500">
          Don't have an account?{' '}
          <Link to="/register" className="font-semibold text-[#6A00D7] hover:text-[#8B24E8] transition-colors">
            Create one
          </Link>
        </p>
      </div>

      {forgotOpen && <ForgotPassword onClose={() => setForgotOpen(false)} />}
    </AuthLayout>
  );
}
