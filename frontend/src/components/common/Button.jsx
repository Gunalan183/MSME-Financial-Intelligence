const variants = {
  primary: 'bg-brand-600 text-white hover:bg-brand-500',
  secondary: 'bg-white text-app-text border border-app-border hover:bg-app-bg',
  purple: 'bg-purple-600 text-white hover:bg-purple-500',
  ghost: 'text-app-muted hover:bg-app-bg hover:text-app-text',
  danger: 'bg-danger-500 text-white hover:bg-red-600',
};

export default function Button({ variant = 'primary', size = 'md', className = '', children, ...props }) {
  const sizes = { sm: 'px-3 py-1.5 text-xs', md: 'px-4 py-2 text-sm', lg: 'px-5 py-2.5 text-sm' };
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
