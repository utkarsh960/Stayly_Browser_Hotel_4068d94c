import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { destinations } from '@/lib/data';

export default function Footer() {
  const [email, setEmail] = useState('');

  function subscribe(e: FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast.error('Enter a valid email address');
      return;
    }
    toast.success('You are on the list', { description: 'One considered email a month. No spam.' });
    setEmail('');
  }

  return (
    <footer className="mt-24 bg-deep pb-28 text-white/70 md:pb-0">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent font-display text-lg font-semibold text-white">S</span>
            <span className="font-display text-2xl text-white">Stayly</span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/55">
            Hand-picked hotels with honest photos, honest prices and free cancellation on every room.
          </p>
          <form onSubmit={subscribe} className="mt-6 flex max-w-sm gap-2">
            <label className="sr-only" htmlFor="newsletter">
              Email
            </label>
            <input
              id="newsletter"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email for monthly escapes"
              className="h-11 flex-1 rounded-full border border-white/15 bg-white/5 px-4 text-sm text-white outline-none placeholder:text-white/35 focus:border-accent"
            />
            <button type="submit" aria-label="Subscribe" className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-white transition hover:bg-accent-dark">
              <ArrowRight className="h-5 w-5" />
            </button>
          </form>
        </div>
        <div>
          <h3 className="font-sans text-sm font-semibold uppercase tracking-wider text-white/40">Destinations</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {destinations.map((d) => (
              <li key={d.id}>
                <Link to={`/search?dest=${encodeURIComponent(d.name)}`} className="transition hover:text-white">
                  {d.name}, {d.country}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-sans text-sm font-semibold uppercase tracking-wider text-white/40">Your trips</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to="/bookings" className="transition hover:text-white">My bookings</Link></li>
            <li><Link to="/saved" className="transition hover:text-white">Saved stays</Link></li>
            <li><Link to="/search" className="transition hover:text-white">All stays</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-6 text-center text-xs text-white/35">
        Stayly is a demo prototype. Sample hotels, no real bookings are made.
      </div>
    </footer>
  );
}
