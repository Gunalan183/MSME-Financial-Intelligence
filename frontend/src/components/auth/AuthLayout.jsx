import '../../styles/auth.css';
import WelcomePanel from './WelcomePanel';

const wavePath =
  'M0,0 L1440,0 L1440,52 C1200,110 960,18 720,58 C480,98 240,30 0,66 Z';

export default function AuthLayout({ title, description, children }) {
  return (
    <div className="auth-page">
      {/* Purple gradient ambient shapes */}
      <div className="auth-blob auth-blob-1" />
      <div className="auth-blob auth-blob-2" />
      <div className="auth-blob auth-blob-3" />
      <div className="auth-blob auth-blob-4" />

      {/* Top and bottom purple waves */}
      <svg className="auth-wave auth-wave-top" viewBox="0 0 1440 90" preserveAspectRatio="none" style={{ height: 90 }} aria-hidden="true">
        <defs>
          <linearGradient id="waveGradTop" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#6A00D7" />
            <stop offset="55%" stopColor="#8B24E8" />
            <stop offset="100%" stopColor="#4B00C8" />
          </linearGradient>
        </defs>
        <path d={wavePath} fill="url(#waveGradTop)" opacity="0.92" />
      </svg>
      <svg className="auth-wave auth-wave-bottom" viewBox="0 0 1440 90" preserveAspectRatio="none" style={{ height: 90 }} aria-hidden="true">
        <defs>
          <linearGradient id="waveGradBottom" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#4B00C8" />
            <stop offset="50%" stopColor="#8B24E8" />
            <stop offset="100%" stopColor="#6A00D7" />
          </linearGradient>
        </defs>
        <path d={wavePath} fill="url(#waveGradBottom)" opacity="0.9" />
      </svg>

      {/* Organic cloud card */}
      <div className="auth-cloud">
        <div className="grid md:grid-cols-[1.15fr_1fr] min-h-[560px] md:min-h-[620px]">
          {/* Left: form */}
          <div className="flex flex-col justify-center px-8 sm:px-12 lg:px-16 py-12 md:py-10">
            {children}
          </div>
          {/* Right: welcome panel */}
          <div className="hidden md:flex items-center justify-center px-10 py-12 border-l border-[#f0e9fb]">
            <WelcomePanel title={title} description={description} />
          </div>
        </div>
        {/* Mobile welcome strip */}
        <div className="md:hidden px-8 pb-8 -mt-2">
          <WelcomePanel title={title} description={description} compact />
        </div>
      </div>
    </div>
  );
}
