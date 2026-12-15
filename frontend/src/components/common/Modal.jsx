import { X } from 'lucide-react';

export default function Modal({ open, onClose, title, children, width = 'max-w-lg' }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-navy-950/50 backdrop-blur-[2px]" onClick={onClose} />
      <div className={`relative w-full ${width} bg-white rounded-2xl shadow-xl max-h-[90vh] overflow-y-auto`}>
        <header className="flex items-center justify-between px-6 py-4 border-b border-app-border sticky top-0 bg-white rounded-t-2xl z-10">
          <h3 className="text-base font-semibold text-app-text">{title}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg text-app-muted hover:bg-app-bg hover:text-app-text">
            <X size={18} />
          </button>
        </header>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
