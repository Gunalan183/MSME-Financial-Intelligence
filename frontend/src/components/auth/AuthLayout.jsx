import WelcomePanel from './WelcomePanel';

export default function AuthLayout({ title, description, children }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f4f1ff] via-purple-50/60 to-indigo-50/80 flex items-center justify-center p-4 sm:p-8 lg:p-10">
      <div className="w-full max-w-6xl">
        <div className="bg-white rounded-[2rem] shadow-2xl shadow-purple-900/10 overflow-hidden grid lg:grid-cols-[1.1fr_1fr]">
          {/* Brand panel — diagonal clipped edge */}
          <div className="relative hidden lg:flex flex-col min-h-[680px]">
            {/* Purple background with diagonal cut */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#150530] via-[#4B00C8] to-[#6A00D7] [clip-path:polygon(0_0,100%_0,74%_100%,0_100%)]">
              <div className="absolute -top-24 -left-16 w-72 h-72 rounded-full bg-purple-400/25 blur-3xl" />
              <div className="absolute top-1/3 -right-10 w-64 h-64 rounded-full bg-fuchsia-400/20 blur-3xl" />
              <div className="absolute -bottom-24 left-1/4 w-80 h-80 rounded-full bg-indigo-400/25 blur-3xl" />
              <div
                className="absolute inset-0 opacity-[0.07]"
                style={{
                  backgroundImage: 'linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)',
                  backgroundSize: '44px 44px',
                }}
              />
            </div>

            <WelcomePanel title={title} description={description} />

            <p className="relative z-10 px-12 pb-9 text-[11px] text-white/40 font-medium tracking-wide">
              © 2026 MSME Financial Intelligence
            </p>
          </div>

          {/* Mobile brand banner */}
          <div className="lg:hidden relative bg-gradient-to-br from-[#150530] via-[#4B00C8] to-[#6A00D7] px-8 pt-9 pb-8 overflow-hidden">
            <div className="absolute -top-16 -right-10 w-56 h-56 rounded-full bg-purple-400/25 blur-3xl" />
            <WelcomePanel title={title} description={description} compact />
          </div>

          {/* Form area */}
          <div className="flex items-center justify-center px-7 sm:px-12 py-10 lg:py-14">
            <div className="w-full max-w-md">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
