export default function AuthButton({ children, loading, className = '', ...props }) {
  return (
    <button
      type="submit"
      className={`w-full h-[52px] rounded-2xl border-none cursor-pointer text-[13px] font-extrabold tracking-[0.12em] text-white bg-gradient-to-r from-[#6A00D7] via-[#8B24E8] to-[#A64DF0] shadow-lg shadow-purple-600/30 hover:shadow-xl hover:shadow-purple-600/40 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 disabled:opacity-60 disabled:pointer-events-none disabled:hover:translate-y-0 ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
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
