import { NavLink } from 'react-router-dom';
import { Compass, Heart, Luggage, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { usePrefs } from '@/context/PrefsContext';
import { useBookings } from '@/context/BookingContext';

export default function MobileTabBar() {
  const { saved } = usePrefs();
  const { bookings } = useBookings();
  const trips = bookings.filter((b) => b.status === 'confirmed').length;
  const items = [
    { to: '/', label: 'Home', icon: Compass, end: true, n: 0 },
    { to: '/search', label: 'Stays', icon: Search, end: false, n: 0 },
    { to: '/saved', label: 'Saved', icon: Heart, end: false, n: saved.length },
    { to: '/bookings', label: 'Trips', icon: Luggage, end: false, n: trips },
  ];
  return (
    <nav className="glass fixed inset-x-3 bottom-3 z-50 flex justify-around rounded-full p-1.5 shadow-lift md:hidden" aria-label="Tabs">
      {items.map(({ to, label, icon: Icon, end, n }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            cn(
              'relative flex flex-1 flex-col items-center gap-0.5 rounded-full py-2 text-[11px] font-medium transition',
              isActive ? 'bg-ink text-canvas' : 'text-ink-mute'
            )
          }
        >
          <Icon className="h-5 w-5" />
          {label}
          {n > 0 && (
            <span className="absolute right-3 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold text-white">
              {n}
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
