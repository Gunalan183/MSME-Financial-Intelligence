import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Building2, Mail, Lock } from 'lucide-react';
import AuthLayout from '../components/auth/AuthLayout';
import AuthInput from '../components/auth/AuthInput';
import AuthButton from '../components/auth/AuthButton';
import { useAuth } from '../context/AuthContext';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register() {
  const [form, setForm] = useState({ fullName: '', businessName: '', email: '', password: '', confirm: '' });
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (form.fullName.trim().length < 2) errs.fullName = 'Full name is required';
    if (form.businessName.trim().length < 2) errs.businessName = 'Business name is required';
    if (!EMAIL_RE.test(form.email.trim())) errs.email = 'Enter a valid email address';
    if (form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    if (form.confirm !== form.password) errs.confirm = 'Passwords do not match';
    if (!agree) errs.agree = 'You must agree to the Terms & Conditions';
    setErrors(errs);
    setFormError('');
    if (Object.keys(errs).length) return;

    setLoading(true);
    try {
      await register({
        full_name: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        business_name: form.businessName.trim(),
      });
      navigate('/');
    } catch (err) {
      const detail = err.response?.data?.detail;
      setFormError(typeof detail === 'string' ? detail : 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Join Us Today!"
      description="Take control of your business finances with intelligent cash flow forecasting, financial insights, and working capital analysis."
    >
      <div className="auth-animate">
        <h1 className="text-4xl font-extrabold text-[#171717] tracking-tight">Create Account</h1>
        <p className="text-[15px] text-[#777777] mt-1.5 mb-7">Start managing your business finances today</p>

        <form onSubmit={submit} noValidate>
          <AuthInput icon={User} placeholder="Full Name" autoComplete="name" value={form.fullName} onChange={set('fullName')} error={errors.fullName} className="mb-3.5" />
          <AuthInput icon={Building2} placeholder="Business Name" autoComplete="organization" value={form.businessName} onChange={set('businessName')} error={errors.businessName} className="mb-3.5" />
          <AuthInput icon={Mail} type="email" placeholder="E-mail" autoComplete="email" value={form.email} onChange={set('email')} error={errors.email} className="mb-3.5" />
          <AuthInput icon={Lock} type="password" placeholder="Password" autoComplete="new-password" value={form.password} onChange={set('password')} error={errors.password} className="mb-3.5" />
          <AuthInput icon={Lock} type="password" placeholder="Confirm Password" autoComplete="new-password" value={form.confirm} onChange={set('confirm')} error={errors.confirm} className="mb-4" />

          <label className="flex items-start gap-2.5 cursor-pointer select-none mb-6 px-1">
            <input type="checkbox" className="auth-checkbox mt-0.5" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            <span className="text-[13px] text-[#555] leading-snug">
              I agree to the <span className="text-[#6A00D7] font-medium">Terms & Conditions</span>.
            </span>
          </label>
          {errors.agree && <p className="text-[11px] text-[#dc2626] -mt-4 mb-4 ml-3">{errors.agree}</p>}

          {formError && (
            <p className="text-xs text-[#dc2626] bg-red-50 border border-red-200 rounded-xl px-4 py-2.5 mb-4">{formError}</p>
          )}

          <AuthButton loading={loading} className="auth-animate-delay">CREATE ACCOUNT</AuthButton>
        </form>

        <p className="text-center text-[13px] text-[#777777] mt-7">
          Already have an account?{' '}
          <Link to="/login" className="auth-link">Sign In</Link>
        </p>
      </div>
    </AuthLayout>
  );
}
