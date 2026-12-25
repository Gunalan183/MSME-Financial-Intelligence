import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Building2, Mail, Lock, Check } from 'lucide-react';
import AuthLayout from '../components/auth/AuthLayout';
import AuthInput from '../components/auth/AuthInput';
import AuthButton from '../components/auth/AuthButton';
import { useAuth } from '../context/AuthContext';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function AuthCheckbox({ checked, onChange }) {
  return (
    <label className="flex items-start gap-2.5 cursor-pointer select-none">
      <input type="checkbox" className="sr-only" checked={checked} onChange={onChange} />
      <span className={`mt-0.5 w-[18px] h-[18px] rounded-md border-2 flex items-center justify-center transition-all duration-200 shrink-0 ${
        checked
          ? 'bg-gradient-to-br from-[#6A00D7] to-[#8B24E8] border-transparent'
          : 'bg-white border-slate-300'
      }`}>
        {checked && <Check size={11} className="text-white" strokeWidth={3.5} />}
      </span>
      <span className="text-[13px] text-slate-600 leading-snug">
        I agree to the <span className="text-[#6A00D7] font-semibold">Terms & Conditions</span>.
      </span>
    </label>
  );
}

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
      <div>
        {/* Heading */}
        <div className="mb-8">
          <h1 className="text-4xl font-extrabold tracking-tight">
            <span className="bg-gradient-to-r from-[#6A00D7] via-[#8B24E8] to-[#A64DF0] bg-clip-text text-transparent">
              Create Account
            </span>
          </h1>
          <p className="text-[15px] text-slate-500 mt-2">Start managing your business finances today</p>
        </div>

        <form onSubmit={submit} noValidate>
          <AuthInput icon={User} placeholder="Full Name" autoComplete="name" value={form.fullName} onChange={set('fullName')} error={errors.fullName} className="mb-3.5" />
          <AuthInput icon={Building2} placeholder="Business Name" autoComplete="organization" value={form.businessName} onChange={set('businessName')} error={errors.businessName} className="mb-3.5" />
          <AuthInput icon={Mail} type="email" placeholder="E-mail" autoComplete="email" value={form.email} onChange={set('email')} error={errors.email} className="mb-3.5" />
          <AuthInput icon={Lock} type="password" placeholder="Password" autoComplete="new-password" value={form.password} onChange={set('password')} error={errors.password} className="mb-3.5" />
          <AuthInput icon={Lock} type="password" placeholder="Confirm Password" autoComplete="new-password" value={form.confirm} onChange={set('confirm')} error={errors.confirm} className="mb-4" />

          <div className="mb-6 px-1">
            <AuthCheckbox checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            {errors.agree && <p className="text-[11px] text-red-500 mt-1.5 ml-7 font-medium">{errors.agree}</p>}
          </div>

          {formError && (
            <div className="flex items-center gap-2.5 text-xs text-red-600 bg-red-50 border border-red-200 rounded-2xl px-4 py-3 mb-4 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
              {formError}
            </div>
          )}

          <AuthButton loading={loading}>CREATE ACCOUNT</AuthButton>
        </form>

        <p className="text-center text-[13px] text-slate-500 mt-7">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#6A00D7] hover:text-[#8B24E8] transition-colors">
            Sign In
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
