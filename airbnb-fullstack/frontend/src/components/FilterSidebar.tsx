import { useMemo } from 'react';
import { Check, Star } from 'lucide-react';
import type { Amenity } from '@/types';
import { cn } from '@/lib/utils';
import { useMoney } from '@/context/PrefsContext';
import { AMENITY_META } from '@/components/AmenityIcon';

export interface Filters {
  minPrice: number | null;
  maxPrice: number | null;
  stars: number[];
  facilities: Amenity[];
  minRating: number;
}

export const defaultFilters: Filters = { minPrice: null, maxPrice: null, stars: [], facilities: [], minRating: 0 };

export function countFilters(f: Filters): number {
  return (f.minPrice !== null ? 1 : 0) + (f.maxPrice !== null ? 1 : 0) + f.stars.length + f.facilities.length + (f.minRating > 0 ? 1 : 0);
}

const FACILITIES: Amenity[] = ['pool', 'spa', 'breakfast', 'wifi', 'beach', 'gym', 'restaurant', 'parking'];
const STARS = [5, 4, 3];
const RATINGS = [
  { v: 0, label: 'Any' },
  { v: 8.5, label: '8.5+' },
  { v: 9, label: '9+' },
];

function CheckRow({ checked, onChange, children }: { checked: boolean; onChange: () => void; children: React.ReactNode }) {
  return (
    <label className="group flex cursor-pointer items-center gap-3 rounded-lg py-1.5">
      <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
      <span
        className={cn(
          'flex h-5 w-5 items-center justify-center rounded-md border transition',
          'peer-focus-visible:ring-2 peer-focus-visible:ring-accent/50',
          checked ? 'border-accent bg-accent text-white' : 'border-ink/25 bg-surface group-hover:border-ink/50'
        )}
      >
        {checked && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
      </span>
      <span className="flex flex-1 items-center gap-2 text-sm text-ink-soft">{children}</span>
    </label>
  );
}

interface FilterSidebarProps {
  filters: Filters;
  onChange: (f: Filters) => void;
  priceBound: number;
  // Nightly "from" prices of the stays before price filtering, used to draw the histogram.
  prices: number[];
}

const BUCKETS = 14;
const FLOOR = 50;

export default function FilterSidebar({ filters, onChange, priceBound, prices }: FilterSidebarProps) {
  const money = useMoney();
  const active = countFilters(filters);
  const lo = Math.max(FLOOR, Math.min(filters.minPrice ?? FLOOR, priceBound));
  const hi = Math.min(priceBound, Math.max(filters.maxPrice ?? priceBound, FLOOR));
  const span = Math.max(1, priceBound - FLOOR);

  const bars = useMemo(() => {
    const counts = Array(BUCKETS).fill(0) as number[];
    prices.forEach((p) => {
      const i = Math.min(BUCKETS - 1, Math.max(0, Math.floor(((p - FLOOR) / span) * BUCKETS)));
      counts[i] += 1;
    });
    const max = Math.max(1, ...counts);
    return counts.map((c, i) => ({ h: c / max, mid: FLOOR + ((i + 0.5) / BUCKETS) * span }));
  }, [prices, span]);

  const toggleStar = (s: number) =>
    onChange({ ...filters, stars: filters.stars.includes(s) ? filters.stars.filter((x) => x !== s) : [...filters.stars, s] });
  const toggleFacility = (a: Amenity) =>
    onChange({
      ...filters,
      facilities: filters.facilities.includes(a) ? filters.facilities.filter((x) => x !== a) : [...filters.facilities, a],
    });

  const setLo = (v: number) => onChange({ ...filters, minPrice: v <= FLOOR ? null : Math.min(v, hi - 10) });
  const setHi = (v: number) => onChange({ ...filters, maxPrice: v >= priceBound ? null : Math.max(v, lo + 10) });

  return (
    <div className="space-y-7 rounded-[28px] bg-surface p-6 shadow-card">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl text-ink">Filters</h2>
        {active > 0 && (
          <button type="button" onClick={() => onChange(defaultFilters)} className="text-sm font-medium text-accent hover:underline">
            Clear all ({active})
          </button>
        )}
      </div>

      <section>
        <div className="flex items-baseline justify-between">
          <h3 className="font-sans text-sm font-semibold text-ink">Price per night</h3>
          <span className="text-sm font-medium text-accent">
            {money(lo)} - {hi >= priceBound ? `${money(priceBound)}+` : money(hi)}
          </span>
        </div>
        <div className="mt-4 flex h-14 items-end gap-[3px]" aria-hidden>
          {bars.map((b, i) => {
            const inside = b.mid >= lo && b.mid <= hi;
            return (
              <span
                key={i}
                className={cn('flex-1 rounded-t-sm transition-colors', inside ? 'bg-accent/70' : 'bg-ink/10')}
                style={{ height: `${Math.max(8, b.h * 100)}%` }}
              />
            );
          })}
        </div>
        <div className="dual-range relative h-6">
          <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-ink/10" />
          <div
            className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-accent"
            style={{ left: `${((lo - FLOOR) / span) * 100}%`, right: `${100 - ((hi - FLOOR) / span) * 100}%` }}
          />
          <input type="range" min={FLOOR} max={priceBound} step={10} value={lo} onChange={(e) => setLo(Number(e.target.value))} aria-label="Minimum price per night" />
          <input type="range" min={FLOOR} max={priceBound} step={10} value={hi} onChange={(e) => setHi(Number(e.target.value))} aria-label="Maximum price per night" />
        </div>
      </section>

      <section>
        <h3 className="mb-3 font-sans text-sm font-semibold text-ink">Guest rating</h3>
        <div className="flex gap-2">
          {RATINGS.map((r) => (
            <button
              key={r.v}
              type="button"
              onClick={() => onChange({ ...filters, minRating: r.v })}
              aria-pressed={filters.minRating === r.v}
              className={cn(
                'flex-1 rounded-xl border py-2 text-sm font-medium transition',
                filters.minRating === r.v ? 'border-ink bg-ink text-canvas' : 'border-ink/15 text-ink-soft hover:border-ink/40'
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </section>

      <section>
        <h3 className="mb-2 font-sans text-sm font-semibold text-ink">Star rating</h3>
        {STARS.map((s) => (
          <CheckRow key={s} checked={filters.stars.includes(s)} onChange={() => toggleStar(s)}>
            <span className="inline-flex items-center gap-0.5 text-accent">
              {Array.from({ length: s }).map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-current" />
              ))}
            </span>
          </CheckRow>
        ))}
      </section>

      <section>
        <h3 className="mb-2 font-sans text-sm font-semibold text-ink">Facilities</h3>
        {FACILITIES.map((a) => {
          const Icon = AMENITY_META[a].icon;
          return (
            <CheckRow key={a} checked={filters.facilities.includes(a)} onChange={() => toggleFacility(a)}>
              <Icon className="h-4 w-4 text-ink-mute" />
              {AMENITY_META[a].label}
            </CheckRow>
          );
        })}
      </section>
    </div>
  );
}
