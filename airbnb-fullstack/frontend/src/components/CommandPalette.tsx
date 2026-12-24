import { useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import { useNavigate } from 'react-router-dom';
import { BedDouble, Compass, CornerDownLeft, Heart, Luggage, MapPin, Moon, Search, Sparkles, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';
import { destinations, hotels } from '@/lib/data';
import { CURRENCIES, usePrefs } from '@/context/PrefsContext';
import { useUI } from '@/context/UIContext';

interface Item {
  id: string;
  label: string;
  hint?: string;
  group: string;
  icon: ComponentType<{ className?: string }>;
  run: () => void;
}

export default function CommandPalette() {
  const { paletteOpen, setPaletteOpen, setConciergeOpen } = useUI();
  const { resolvedDark, setTheme, setCurrency, currency } = usePrefs();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const close = () => setPaletteOpen(false);
  const go = (to: string) => () => { close(); navigate(to); };

  const items = useMemo<Item[]>(() => {
    const list: Item[] = [
      { id: 'p-home', label: 'Home', group: 'Go to', icon: Compass, run: go('/') },
      { id: 'p-stays', label: 'All stays', group: 'Go to', icon: Search, run: go('/search') },
      { id: 'p-saved', label: 'Saved stays', group: 'Go to', icon: Heart, run: go('/saved') },
      { id: 'p-trips', label: 'My bookings', group: 'Go to', icon: Luggage, run: go('/bookings') },
      {
        id: 'a-ask',
        label: 'Ask the Stayly concierge',
        hint: 'Describe a trip in plain words',
        group: 'Actions',
        icon: Sparkles,
        run: () => { close(); setConciergeOpen(true); },
      },
      {
        id: 'a-theme',
        label: resolvedDark ? 'Switch to light theme' : 'Switch to dark theme',
        group: 'Actions',
        icon: resolvedDark ? Sun : Moon,
        run: () => { setTheme(resolvedDark ? 'light' : 'dark'); close(); },
      },
      ...CURRENCIES.filter((c) => c.code !== currency).map((c) => ({
        id: `c-${c.code}`,
        label: `Show prices in ${c.code}`,
        group: 'Actions',
        icon: Compass,
        run: () => { setCurrency(c.code); close(); },
      })),
      ...destinations.map((d) => ({
        id: `d-${d.id}`,
        label: d.name,
        hint: d.country,
        group: 'Destinations',
        icon: MapPin,
        run: go(`/search?dest=${encodeURIComponent(d.name)}`),
      })),
      ...hotels.map((h) => ({
        id: `h-${h.id}`,
        label: h.name,
        hint: `${h.city}, ${h.country}`,
        group: 'Hotels',
        icon: BedDouble,
        run: go(`/hotels/${h.id}`),
      })),
    ];
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolvedDark, currency]);

  const q = query.trim().toLowerCase();
  const filtered = useMemo(
    () => (q ? items.filter((i) => `${i.label} ${i.hint ?? ''} ${i.group}`.toLowerCase().includes(q)) : items.slice(0, 12)),
    [items, q]
  );

  useEffect(() => {
    if (paletteOpen) {
      setQuery('');
      setIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [paletteOpen]);

  useEffect(() => setIndex(0), [q]);

  useEffect(() => {
    listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [index]);

  if (!paletteOpen) return null;

  function onKey(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setIndex((i) => Math.min(filtered.length - 1, i + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setIndex((i) => Math.max(0, i - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); filtered[index]?.run(); }
    else if (e.key === 'Escape') { close(); }
  }

  let lastGroup = '';
  return (
    <div className="fixed inset-0 z-[95] flex items-start justify-center px-4 pt-[12vh]" role="dialog" aria-modal="true" aria-label="Search and commands">
      <div className="absolute inset-0 bg-black/55 backdrop-blur-sm animate-in fade-in" onClick={close} />
      <div className="glass relative w-full max-w-xl overflow-hidden rounded-3xl shadow-lift animate-in fade-in zoom-in-95" onKeyDown={onKey}>
        <div className="flex items-center gap-3 border-b border-ink/10 px-5">
          <Search className="h-5 w-5 text-ink-mute" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search destinations, hotels, or run a command"
            className="h-14 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-ink-mute/70"
          />
          <kbd className="rounded-md border border-ink/15 px-1.5 py-0.5 text-[11px] text-ink-mute">Esc</kbd>
        </div>
        <ul ref={listRef} className="max-h-[52vh] overflow-y-auto p-2">
          {filtered.length === 0 && (
            <li className="px-4 py-10 text-center text-sm text-ink-mute">Nothing matches "{query}"</li>
          )}
          {filtered.map((item, i) => {
            const header = item.group !== lastGroup;
            lastGroup = item.group;
            const Icon = item.icon;
            return (
              <li key={item.id}>
                {header && (
                  <p className="px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wider text-ink-mute">{item.group}</p>
                )}
                <button
                  type="button"
                  data-active={i === index}
                  onMouseEnter={() => setIndex(i)}
                  onClick={item.run}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition',
                    i === index ? 'bg-accent text-white' : 'text-ink'
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0 opacity-80" />
                  <span className="flex-1 truncate text-sm font-medium">{item.label}</span>
                  {item.hint && (
                    <span className={cn('truncate text-xs', i === index ? 'text-white/75' : 'text-ink-mute')}>{item.hint}</span>
                  )}
                  {i === index && <CornerDownLeft className="h-4 w-4 opacity-80" />}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
