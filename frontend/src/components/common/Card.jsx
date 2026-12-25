export default function Card({ title, subtitle, action, children, className = '' }) {
  return (
    <section className={`bg-white rounded-2xl border border-app-border/50 shadow-sm hover:shadow-md transition-shadow duration-300 ${className}`}>
      {(title || action) && (
        <header className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-app-border/30">
          <div className="flex-1">
            {title && (
              <h3 className="text-[15px] font-bold text-app-text tracking-tight">{title}</h3>
            )}
            {subtitle && (
              <p className="text-xs text-app-muted mt-1 font-medium">{subtitle}</p>
            )}
          </div>
          {action && <div className="flex-shrink-0">{action}</div>}
        </header>
      )}
      <div className="px-6 pb-6 pt-2">{children}</div>
    </section>
  );
}
