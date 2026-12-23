import { useMemo, useState } from 'react';
import type { Hotel, TripType } from '@/types';
import { formatMonthYear } from '@/lib/dates';
import { TRIP_TYPES } from '@/lib/data';
import { ScoreBadge } from '@/components/StarRating';
import { Chip } from '@/components/ui';

type Sort = 'recent' | 'high' | 'low';

export default function ReviewList({ hotel }: { hotel: Hotel }) {
  const [trip, setTrip] = useState<TripType | 'All'>('All');
  const [sort, setSort] = useState<Sort>('recent');
  const [all, setAll] = useState(false);

  const clamp = (n: number) => Math.min(10, Math.max(0, n));
  const cats = [
    ['Cleanliness', clamp(hotel.rating + 0.2)],
    ['Location', clamp(hotel.rating - 0.1)],
    ['Service', clamp(hotel.rating + 0.3)],
    ['Value', clamp(hotel.rating - 0.4)],
  ] as const;

  // Guest score spread, shaped around the hotel rating.
  const dist = useMemo(() => {
    const top = Math.min(0.78, 0.35 + (hotel.rating - 8) * 0.28);
    const rest = (1 - top) / 2.4;
    const raw = [top, rest * 1.2, rest * 0.7, rest * 0.3, rest * 0.2];
    return ['Exceptional 9+', 'Wonderful 8-9', 'Good 7-8', 'Fair 6-7', 'Poor below 6'].map((label, i) => ({ label, pct: Math.round(raw[i] * 100) }));
  }, [hotel.rating]);

  const list = useMemo(() => {
    const filtered = hotel.reviews.filter((r) => trip === 'All' || r.trip === trip);
    return [...filtered].sort((a, b) => (sort === 'recent' ? b.date.localeCompare(a.date) : sort === 'high' ? b.rating - a.rating : a.rating - b.rating));
  }, [hotel.reviews, trip, sort]);
  const shown = all ? list : list.slice(0, 4);

  return (
    <div>
      <div className="grid gap-8 rounded-[28px] bg-surface p-6 shadow-card md:grid-cols-[auto_1fr_1fr] md:items-center md:gap-10">
        <div>
          <span className="font-display text-7xl leading-none text-ink">{hotel.rating.toFixed(1)}</span>
          <ScoreBadge rating={hotel.rating} reviewCount={hotel.reviewCount} className="mt-4" />
        </div>
        <ul className="space-y-2">
          {dist.map((d) => (
            <li key={d.label} className="flex items-center gap-3 text-xs">
              <span className="w-28 shrink-0 text-ink-soft">{d.label}</span>
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/10">
                <span className="block h-full rounded-full bg-accent" style={{ width: `${d.pct}%` }} />
              </span>
              <span className="w-8 text-right tabular-nums text-ink-mute">{d.pct}%</span>
            </li>
          ))}
        </ul>
        <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2 md:grid-cols-1">
          {cats.map(([label, value]) => (
            <div key={label}>
              <div className="flex justify-between text-sm">
                <span className="text-ink-soft">{label}</span>
                <span className="font-semibold text-ink">{value.toFixed(1)}</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink/10">
                <div className="h-full rounded-full bg-sage" style={{ width: `${value * 10}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {(['All', ...TRIP_TYPES] as const).map((t) => (
            <Chip key={t} active={trip === t} onClick={() => setTrip(t)}>
              {t === 'All' ? 'All travellers' : t}
            </Chip>
          ))}
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as Sort)}
          aria-label="Sort reviews"
          className="h-10 rounded-full border border-ink/15 bg-surface px-4 text-sm font-medium text-ink outline-none focus:border-accent"
        >
          <option value="recent">Most recent</option>
          <option value="high">Highest rated</option>
          <option value="low">Lowest rated</option>
        </select>
      </div>

      {list.length === 0 ? (
        <p className="mt-6 rounded-3xl border border-dashed border-ink/20 p-10 text-center text-ink-soft">No reviews from {trip.toLowerCase()} travellers yet.</p>
      ) : (
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {shown.map((r) => (
            <li key={r.id} className="rounded-[28px] border border-ink/10 bg-surface p-6">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft font-display text-lg text-accent-dark">{r.author[0]}</span>
                  <div>
                    <p className="text-sm font-semibold text-ink">{r.author}</p>
                    <p className="text-xs text-ink-mute">
                      {r.country} - {r.trip} - {formatMonthYear(r.date)}
                    </p>
                  </div>
                </div>
                <span className="flex h-8 min-w-8 items-center justify-center rounded-lg rounded-bl-none bg-ink px-1.5 text-sm font-semibold text-canvas">{r.rating}</span>
              </div>
              <h4 className="mt-4 font-display text-lg text-ink">{r.title}</h4>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{r.text}</p>
            </li>
          ))}
        </ul>
      )}

      {list.length > 4 && (
        <div className="mt-6 text-center">
          <button type="button" onClick={() => setAll((v) => !v)} className="text-sm font-semibold text-accent hover:underline">
            {all ? 'Show fewer reviews' : `Show all ${list.length} reviews`}
          </button>
        </div>
      )}
    </div>
  );
}
