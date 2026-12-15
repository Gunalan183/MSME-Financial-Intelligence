import { Zap } from 'lucide-react';

export default function WelcomePanel({ title, description, compact = false }) {
  return (
    <div className={`text-center ${compact ? 'py-2' : ''}`}>
      <div className="inline-flex items-center gap-2 mb-5">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#6A00D7] to-[#8B24E8] flex items-center justify-center shadow-lg shadow-purple-900/30 animate-gradient">
          <Zap size={17} className="text-white" fill="currentColor" />
        </div>
        <span className="text-[13px] font-bold tracking-wide text-[#171717]">MSME Financial Intelligence</span>
      </div>
      <h2 className="text-3xl font-extrabold text-[#171717] tracking-tight bg-gradient-to-r from-[#6A00D7] via-[#8B24E8] to-[#A64DF0] bg-clip-text text-transparent animate-gradient-text">{title}</h2>
      <p className="mt-4 text-[14px] leading-relaxed text-[#777777] max-w-sm mx-auto">
        {description}
      </p>
    </div>
  );
}
