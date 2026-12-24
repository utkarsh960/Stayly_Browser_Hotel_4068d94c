import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { MapPin, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { destinations, photo } from '@/lib/data';
import { readStay, stayQuery } from '@/lib/search';
import DateRangePicker from '@/components/DateRangePicker';
import GuestPicker from '@/components/GuestPicker';
import { buttonClass } from '@/components/ui';

export default function SearchBar({ compact = false }: { compact?: boolean }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initial = readStay(params);

  const [dest, setDest] = useState(initial.destination);
  const [checkIn, setCheckIn] = useState(initial.checkIn);
  const [checkOut, setCheckOut] = useState(initial.checkOut);
  const [guests, setGuests] = useState(initial.guests);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  // Keep the bar in sync when the URL changes (for example from a destination card).
  const query = params.toString();
  useEffect(() => {
    const s = readStay(params);
    setDest(s.destination);
    setCheckIn(s.checkIn);
    setCheckOut(s.checkOut);
    setGuests(s.guests);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const suggestions = destinations.filter((d) => `${d.name} ${d.country}`.toLowerCase().includes(dest.trim().toLowerCase()));

  function submit(e: FormEvent) {
    e.preventDefault();
    const vibe = params.get('vibe');
    const extra: Record<string, string> = vibe ? { vibe } : {};
    navigate(`/search?${stayQuery({ destination: dest.trim(), checkIn, checkOut, guests }, extra)}`);
    setOpen(false);
  }

  const divider = 'lg:border-l lg:border-ink/10';

  return (
    <form
      onSubmit={submit}
      className={cn('glass relative rounded-[32px] p-2.5 text-left', compact ? 'shadow-card' : 'shadow-lift')}
    >
      <div className="grid gap-1 lg:grid-cols-[1.4fr_1.7fr_0.9fr_auto] lg:items-center">
        <div ref={wrapRef} className="relative rounded-2xl px-4 py-3 transition hover:bg-ink/[0.05] lg:py-2">
          <label htmlFor="dest" className="block text-[11px] font-semibold uppercase tracking-wider text-ink-mute">
            Where to?
          </label>
          <div className="mt-0.5 flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-accent" />
            <input
              id="dest"
              value={dest}
              autoComplete="off"
              placeholder="Anywhere - try Bali or Paris"
              onFocus={() => setOpen(true)}
              onChange={(e) => {
                setDest(e.target.value);
                setOpen(true);
              }}
              className="w-full bg-transparent text-[15px] font-medium text-ink outline-none placeholder:text-ink-mute/60"
            />
          </div>
          {open && suggestions.length > 0 && (
            <ul className="glass absolute left-0 top-full z-[70] mt-3 w-full min-w-[300px] overflow-hidden rounded-2xl p-2 shadow-lift animate-in fade-in zoom-in-95">
              {suggestions.map((d) => (
                <li key={d.id}>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setDest(d.name);
                      setOpen(false);
                    }}
                    className="flex w-full items-center gap-3 rounded-xl p-2 text-left transition hover:bg-ink/[0.06]"
                  >
                    <img src={photo(d.image, 120)} alt="" className="h-11 w-11 rounded-lg object-cover" />
                    <span>
                      <span className="block text-sm font-semibold text-ink">{d.name}</span>
                      <span className="block text-xs text-ink-mute">{d.country} - {d.blurb}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <DateRangePicker
          checkIn={checkIn}
          checkOut={checkOut}
          onChange={(a, b) => {
            setCheckIn(a);
            setCheckOut(b);
          }}
          priceBase={150}
          className={divider}
        />
        <div className={divider}>
          <GuestPicker value={guests} onChange={setGuests} align="right" />
        </div>

        <button type="submit" className={buttonClass({ size: 'lg', className: 'mt-1 w-full lg:mt-0 lg:w-auto' })}>
          <Search className="h-5 w-5" />
          Search
        </button>
      </div>
    </form>
  );
}
