import type { ReactNode } from 'react';
import Navbar from './Navbar';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1">
        {children}
      </main>
      <footer className="bg-primary-800 border-t border-gold-400/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="font-serif text-lg font-bold text-white">
                法智<span className="text-gold-400">云</span>
              </span>
              <span className="text-sm text-white/50">|</span>
              <span className="text-sm text-white/60">专业法律服务平台</span>
            </div>
            <div className="text-sm text-white/50">
              © 2025 法智云. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
