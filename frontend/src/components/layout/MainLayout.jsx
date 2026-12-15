import { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

export default function MainLayout({ children, title, subtitle, onSearch }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0 bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50">
        <Header onMenuClick={() => setSidebarOpen(true)} onSearch={onSearch} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          {(title || subtitle) && (
            <div className="mb-5">
              {title && <h1 className="text-xl sm:text-2xl font-bold text-app-text">{title}</h1>}
              {subtitle && <p className="text-sm text-app-muted mt-1">{subtitle}</p>}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
