export default function AuthButton({ children, loading, className = '', ...props }) {
  return (
    <button type="submit" className={`auth-btn ${className}`} disabled={loading || props.disabled} {...props}>
      {loading ? (
        <span className="inline-flex items-center gap-2">
          <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
          Please wait…
        </span>
      ) : (
        children
      )}
    </button>
  );
}
