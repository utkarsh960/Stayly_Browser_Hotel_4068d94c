import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import MobileTabBar from '@/components/layout/MobileTabBar';
import CommandPalette from '@/components/CommandPalette';
import Concierge from '@/components/Concierge';
import CompareTray from '@/components/CompareTray';
import { useUI } from '@/context/UIContext';

export default function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const { setPaletteOpen, setConciergeOpen, paletteOpen } = useUI();
  const isHome = pathname === '/';

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen(!paletteOpen);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paletteOpen, setPaletteOpen]);

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Header />
      <main
        key={pathname}
        className={isHome ? 'flex-1 animate-in fade-in duration-500' : 'flex-1 pt-20 animate-in fade-in duration-500'}
      >
        {children}
      </main>
      <Footer />
      <MobileTabBar />
      <CompareTray />
      <button
        type="button"
        onClick={() => setConciergeOpen(true)}
        aria-label="Ask the Stayly concierge"
        className="group fixed bottom-24 right-4 z-[55] flex h-14 items-center gap-2 rounded-full bg-accent pl-4 pr-4 text-sm font-medium text-white shadow-glow transition hover:bg-accent-dark md:bottom-6 md:right-6"
      >
        <Sparkles className="h-5 w-5 transition group-hover:rotate-12" />
        <span className="hidden sm:inline">Ask Stayly</span>
      </button>
      <CommandPalette />
      <Concierge />
    </div>
  );
}
