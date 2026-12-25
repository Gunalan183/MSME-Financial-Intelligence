import { Zap, TrendingUp, Bot, Wallet, CheckCircle2 } from 'lucide-react';

const features = [
  { icon: TrendingUp, text: 'Cash flow forecasting' },
  { icon: Bot, text: 'AI-powered insights' },
  { icon: Wallet, text: 'Working capital analysis' },
];

export default function WelcomePanel({ title, description, compact = false }) {
  if (compact) {
    return (
      <div className="text-center py-4">
        <div className="inline-flex items-center gap-2 mb-4">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#6A00D7] to-[#8B24E8] flex items-center justify-center shadow-lg shadow-purple-900/30">
            <Zap size={17} className="text-white" fill="currentColor" />
          </div>
          <span className="text-[13px] font-bold tracking-wide text-slate-800">MSME Financial Intelligence</span>
        </div>
        <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">{title}</h2>
        <p className="mt-3 text-[13px] leading-relaxed text-slate-500 max-w-sm mx-auto">{description}</p>
      </div>
    );
  }

  return (
    <div className="relative z-10 flex-1 flex flex-col justify-center px-12 xl:px-16 py-14">
      {/* Logo */}
      <div className="inline-flex items-center gap-3 mb-10 w-fit">
        <div className="w-11 h-11 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/20 flex items-center justify-center">
          <Zap size={19} className="text-white" fill="currentColor" />
        </div>
        <span className="text-sm font-bold text-white tracking-wide">MSME Financial Intelligence</span>
      </div>

      {/* Headline */}
      <h1 className="text-4xl xl:text-[2.75rem] font-extrabold text-white leading-[1.15] tracking-tight">
        {title}
      </h1>
      <p className="mt-5 text-[15px] leading-relaxed text-white/65 max-w-md">
        {description}
      </p>

      {/* Feature cards — descending fill: full → less → least */}
      <div className="mt-10 flex flex-col gap-3 max-w-md">
        {features.map(({ icon: Icon, text }, i) => {
          const fills = ['bg-white/20 border-white/25', 'bg-white/12 border-white/15', 'bg-white/6 border-white/10'];
          const iconBgs = ['bg-white/25', 'bg-white/15', 'bg-white/10'];
          return (
            <div
              key={text}
              className={`flex items-center gap-3.5 px-4 py-3 rounded-2xl backdrop-blur-sm ${fills[i]}`}
            >
              <div className={`w-9 h-9 rounded-xl ${iconBgs[i]} flex items-center justify-center shrink-0`}>
                <Icon size={16} className="text-white" />
              </div>
              <span className="text-[13px] font-semibold text-white/90">{text}</span>
              <CheckCircle2 size={15} className="text-emerald-300 ml-auto shrink-0" />
            </div>
          );
        })}
      </div>
    </div>
  );
}
