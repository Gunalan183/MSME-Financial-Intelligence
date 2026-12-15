import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock } from 'lucide-react';
import AuthLayout from '../components/auth/AuthLayout';
import AuthInput from '../components/auth/AuthInput';
import AuthButton from '../components/auth/AuthButton';
import ForgotPassword from '../components/auth/ForgotPassword';
import { useAuth } from '../context/AuthContext';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
      <div className="auth-animate">
        <h1 className="text-4xl font-extrabold text-[#171717] tracking-tight">Hello!</h1>
        <p className="text-[15px] text-[#777777] mt-1.5 mb-8">Sign in to your account</p>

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
            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                className="auth-checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span className="text-[13px] text-[#555]">Remember Me</span>
            </label>
            <button type="button" className="text-[13px] font-semibold text-[#6A00D7] hover:text-[#8B24E8] hover:underline" onClick={() => setForgotOpen(true)}>
              Forgot Password?
            </button>
          </div>

          {formError && (
            <p className="text-xs text-[#dc2626] bg-red-50 border border-red-200 rounded-xl px-4 py-2.5 mb-4">{formError}</p>
          )}

          <AuthButton loading={loading} className="auth-animate-delay">SIGN IN</AuthButton>
        </form>

        <p className="text-center text-[13px] text-[#777777] mt-7">
          Don't have an account?{' '}
          <Link to="/register" className="auth-link">Create</Link>
        </p>

        <p className="text-center text-[10px] text-[#aaa] mt-6">
          Demo credentials: demo@abctraders.in / demo1234
        </p>
      </div>

      {forgotOpen && <ForgotPassword onClose={() => setForgotOpen(false)} />}
    </AuthLayout>
  );
}
