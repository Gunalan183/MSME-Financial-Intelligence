import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';

export default function AuthInput({ icon: Icon, label, error, className = '', inputClassName = '', rightSlot, ...props }) {
  const [show, setShow] = useState(false);
  const isPassword = props.type === 'password';
  const type = isPassword ? (show ? 'text' : 'password') : props.type;

  return (
    <div className={className}>
      {label && <label className="block text-[13px] font-medium text-[#171717] mb-2 ml-2">{label}</label>}
      <div className="auth-input-wrap">
        {Icon && <Icon size={18} className="auth-icon" strokeWidth={1.8} />}
        <input {...props} type={type} className={`auth-input ${inputClassName}`} />
        {isPassword ? (
          <button
            type="button"
            className="auth-input-eye"
            onClick={() => setShow((s) => !s)}
            tabIndex={-1}
            aria-label={show ? 'Hide password' : 'Show password'}
          >
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        ) : (
          rightSlot
        )}
      </div>
      {error && <p className="text-[11px] text-[#dc2626] mt-1.5 ml-3">{error}</p>}
    </div>
  );
}
