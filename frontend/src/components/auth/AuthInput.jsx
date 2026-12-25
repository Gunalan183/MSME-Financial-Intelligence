import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';

export default function AuthInput({ icon: Icon, label, error, className = '', inputClassName = '', rightSlot, ...props }) {
  const [show, setShow] = useState(false);
  const isPassword = props.type === 'password';
  const type = isPassword ? (show ? 'text' : 'password') : props.type;

  return (
    <div className={className}>
      {label && <label className="block text-[13px] font-semibold text-slate-700 mb-2 ml-1">{label}</label>}
      <div className="relative flex items-center">
        {Icon && (
          <Icon size={18} className="absolute left-4 text-slate-400 pointer-events-none" strokeWidth={1.8} />
        )}
        <input
          {...props}
          type={type}
          className={`w-full h-[52px] ${Icon ? 'pl-11' : 'pl-5'} pr-11 rounded-2xl border text-sm text-slate-800 bg-slate-50/70 outline-none transition-all duration-200 placeholder:text-slate-400 ${
            error
              ? 'border-red-300 focus:border-red-400 focus:bg-white focus:ring-4 focus:ring-red-500/10'
              : 'border-slate-200 hover:border-slate-300 focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-500/10'
          } ${inputClassName}`}
        />
        {isPassword ? (
          <button
            type="button"
            className="absolute right-4 text-slate-400 hover:text-purple-600 transition-colors"
            onClick={() => setShow((s) => !s)}
            tabIndex={-1}
            aria-label={show ? 'Hide password' : 'Show password'}
          >
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        ) : (
          rightSlot && <div className="absolute right-4">{rightSlot}</div>
        )}
      </div>
      {error && <p className="text-[11px] text-red-500 mt-1.5 ml-4 font-medium">{error}</p>}
    </div>
  );
}
