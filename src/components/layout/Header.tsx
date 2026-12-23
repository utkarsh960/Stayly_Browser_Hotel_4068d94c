import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Heart, Luggage, Moon, Search, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useBookings } from '@/context/BookingContext';
import { CURRENCIES, usePrefs, type Currency } from '@/context/PrefsContext';
import { useUI } from '@/context/UIContext';

export default function Header() {
  const { pathname } = useLocation();
  const { bookings } = useBookings();
  const { saved, currency, setCurrency, resolvedDark, setTheme } = usePrefs();
  const { setPaletteOpen } = useUI();
  const [scrolled, setScrolled] = useState(false);
  const active = bookings.filter((b) => b.status === 'confirmed').length;
  const overHero = pathname === '/' && !scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const link = ({ isActive }: { isActive: boolean }) =>
    cn(
      'relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition',
      overHero ? 'text-white/85 hover:bg-white/15 hover:text-white' : 'text-ink-soft hover:bg-ink/5 hover:text-ink',
      isActive && (overHero ? 'bg-white/20 text-white' : 'bg-ink/[0.06] text-ink')
    );

  const iconBtn = cn(
    'flex h-10 w-10 items-center justify-center rounded-full transition',
    overHero ? 'text-white hover:bg-white/15' : 'text-ink-soft hover:bg-ink/5 hover:text-ink'
  );

  const count = (n: number) =>
    n > 0 ? (
      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[11px] font-semibold text-white">{n}</span>
    ) : null;

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6">
      <div
        className={cn(
          'pointer-events-auto mx-auto flex h-14 max-w-6xl items-center justify-between rounded-full pl-4 pr-2 transition-all duration-500',
          overHero ? 'glass-dark' : 'glass shadow-card'
        )}
      >
        <Link to="/" className="group flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent font-display text-base font-semibold text-white transition group-hover:rotate-[-8deg]">
            S
          </span>
          <span className={cn('font-display text-xl font-medium tracking-tight', overHero ? 'text-white' : 'text-ink')}>Stayly</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          <NavLink to="/search" className={link}>
            Stays
          </NavLink>
          <NavLink to="/saved" className={link}>
            <Heart className="h-4 w-4" />
            Saved
            {count(saved.length)}
          </NavLink>
          <NavLink to="/bookings" className={link}>
            <Luggage className="h-4 w-4" />
            Trips
            {count(active)}
          </NavLink>
        </nav>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className={cn(
              'hidden h-10 items-center gap-2 rounded-full px-3.5 text-sm transition lg:flex',
              overHero ? 'bg-white/10 text-white/80 hover:bg-white/20' : 'bg-ink/5 text-ink-mute hover:bg-ink/10'
            )}
            aria-label="Open search and commands"
          >
            <Search className="h-4 w-4" />
            Search or ask
            <kbd className="rounded-md border border-current/20 px-1.5 text-[11px] opacity-70">Ctrl K</kbd>
          </button>
          <button type="button" onClick={() => setPaletteOpen(true)} className={cn(iconBtn, 'lg:hidden')} aria-label="Search">
            <Search className="h-5 w-5" />
          </button>
          <label className="hidden sm:block">
            <span className="sr-only">Currency</span>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as Currency)}
              className={cn(
                'h-10 cursor-pointer appearance-none rounded-full bg-transparent px-3 text-sm font-medium outline-none transition',
                overHero ? 'text-white hover:bg-white/15 [&>option]:text-black' : 'text-ink-soft hover:bg-ink/5'
              )}
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => setTheme(resolvedDark ? 'light' : 'dark')}
            className={iconBtn}
            aria-label={resolvedDark ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {resolvedDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </div>
      </div>
    </header>
  );
}
