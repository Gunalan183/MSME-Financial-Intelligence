export default function Card({ title, subtitle, action, children, className = '' }) {
  return (
    <section className={`bg-white rounded-2xl border border-app-border shadow-[0_1px_3px_rgba(16,29,53,0.06)] ${className}`}>
      {(title || action) && (
        <header className="flex items-center justify-between px-5 pt-4 pb-3">
          <div>
            <h3 className="text-[15px] font-semibold text-app-text">{title}</h3>
            {subtitle && <p className="text-xs text-app-muted mt-0.5">{subtitle}</p>}
          </div>
          {action}
        </header>
      )}
      <div className="px-5 pb-5">{children}</div>
    </section>
  );
}
