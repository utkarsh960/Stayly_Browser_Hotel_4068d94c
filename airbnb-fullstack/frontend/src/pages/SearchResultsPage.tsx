import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { LayoutList, Map as MapIcon, SearchX, SlidersHorizontal, X } from 'lucide-react';
import type { Hotel, Vibe } from '@/types';
import { cn } from '@/lib/utils';
import { destinations, searchHotels, VIBES } from '@/lib/data';
import { fetchListings, toHotel } from '@/lib/listings';
import { useStay } from '@/lib/search';
import { useMoney } from '@/context/PrefsContext';
import SearchBar from '@/components/SearchBar';
import HotelCard from '@/components/HotelCard';
import FilterSidebar, { countFilters, defaultFilters, type Filters } from '@/components/FilterSidebar';
import FlexStrip from '@/components/FlexStrip';
import MapView from '@/components/MapView';
import { AMENITY_META } from '@/components/AmenityIcon';
import { Button, Chip } from '@/components/ui';

type SortKey = 'recommended' | 'price-asc' | 'price-desc' | 'rating';

const SORTS: { key: SortKey; label: string }[] = [
  { key: 'recommended', label: 'Recommended' },
  { key: 'price-asc', label: 'Price: low to high' },
  { key: 'price-desc', label: 'Price: high to low' },
  { key: 'rating', label: 'Guest rating' },
];

function sortHotels(list: Hotel[], sort: SortKey): Hotel[] {
  const copy = [...list];
  switch (sort) {
    case 'price-asc':
      return copy.sort((a, b) => a.fromPrice - b.fromPrice);
    case 'price-desc':
      return copy.sort((a, b) => b.fromPrice - a.fromPrice);
    case 'rating':
      return copy.sort((a, b) => b.rating - a.rating);
    default:
      return copy.sort(
        (a, b) =>
          b.rating * 3 + Math.log(b.reviewCount + 1) -
          (a.rating * 3 + Math.log(a.reviewCount + 1)),
      );
  }
}

export default function SearchResultsPage() {
  const money = useMoney();
  const { stay, nights, update } = useStay();
  const [params, setParams] = useSearchParams();
  const [view, setView] = useState<'list' | 'map'>('list');
  const [sort, setSort] = useState<SortKey>('recommended');
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [hoverId, setHoverId] = useState<string | null>(null);

  // Live data from the API; falls back to mock data if the API is unreachable.
  const [liveHotels, setLiveHotels] = useState<Hotel[] | null>(null);
  const [apiLoading, setApiLoading] = useState(true);

  useEffect(() => {
    setApiLoading(true);
    fetchListings({
      city: stay.destination || undefined,
      guests: stay.guests > 1 ? stay.guests : undefined,
      limit: 50,
    })
      .then((page) => setLiveHotels(page.items.map((l) => toHotel(l))))
      .catch(() => setLiveHotels(null))
      .finally(() => setApiLoading(false));
  }, [stay.destination, stay.guests]);

  const vibe = (VIBES.find((v) => v.id === params.get('vibe'))?.id ?? null) as Vibe | null;
  const setVibe = (v: Vibe | null) => {
    const q = new URLSearchParams(params);
    if (v) q.set('vibe', v);
    else q.delete('vibe');
    setParams(q, { replace: true });
  };

  // Use live data when available; fall through to mock searchHotels otherwise.
  const matches = useMemo(() => {
    const base = liveHotels ?? searchHotels(stay.destination);
    return base.filter((h) => !vibe || h.vibes.includes(vibe));
  }, [liveHotels, stay.destination, vibe]);

  const priceBound = useMemo(
    () => Math.ceil(Math.max(100, ...matches.map((h) => h.fromPrice)) / 50) * 50,
    [matches],
  );

  const results = useMemo(() => {
    const filtered = matches.filter(
      (h) =>
        (filters.minPrice === null || h.fromPrice >= filters.minPrice) &&
        (filters.maxPrice === null || h.fromPrice <= filters.maxPrice) &&
        (filters.stars.length === 0 || filters.stars.includes(h.stars)) &&
        h.rating >= filters.minRating &&
        filters.facilities.every((a) => h.amenities.includes(a)),
    );
    return sortHotels(filtered, sort);
  }, [matches, filters, sort]);

  const active = countFilters(filters);
  const title = vibe
    ? `${VIBES.find((v) => v.id === vibe)?.label} stays${stay.destination ? ` in ${stay.destination}` : ''}`
    : stay.destination
      ? `Stays in ${stay.destination}`
      : 'All stays';
  const cheapest = results.length ? Math.min(...results.map((h) => h.rooms[0].price)) : 150;

  const chips: { label: string; remove: () => void }[] = [];
  if (filters.minPrice !== null)
    chips.push({ label: `From ${money(filters.minPrice)}`, remove: () => setFilters({ ...filters, minPrice: null }) });
  if (filters.maxPrice !== null)
    chips.push({ label: `Up to ${money(filters.maxPrice)}`, remove: () => setFilters({ ...filters, maxPrice: null }) });
  if (filters.minRating > 0)
    chips.push({ label: `Rated ${filters.minRating}+`, remove: () => setFilters({ ...filters, minRating: 0 }) });
  filters.stars.forEach((s) =>
    chips.push({ label: `${s} stars`, remove: () => setFilters({ ...filters, stars: filters.stars.filter((x) => x !== s) }) }),
  );
  filters.facilities.forEach((a) =>
    chips.push({
      label: AMENITY_META[a].label,
      remove: () => setFilters({ ...filters, facilities: filters.facilities.filter((x) => x !== a) }),
    }),
  );

  return (
    <div>
      <div className="border-b border-ink/10 bg-sunken/60">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <SearchBar compact />
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <Chip active={vibe === null} onClick={() => setVibe(null)}>
            All vibes
          </Chip>
          {VIBES.map((v) => (
            <Chip key={v.id} active={vibe === v.id} onClick={() => setVibe(vibe === v.id ? null : v.id)}>
              {v.label}
            </Chip>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl text-ink sm:text-5xl">{title}</h1>
            <p className="mt-2 text-sm text-ink-mute">
              {apiLoading ? (
                'Loading…'
              ) : (
                <>
                  {results.length} of {matches.length} {matches.length === 1 ? 'property' : 'properties'} &mdash;{' '}
                  {nights} {nights === 1 ? 'night' : 'nights'}, {stay.guests}{' '}
                  {stay.guests === 1 ? 'guest' : 'guests'}
                  {liveHotels === null && ' (showing sample data)'}
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setFiltersOpen((o) => !o)}>
              <SlidersHorizontal className="h-4 w-4" />
              Filters{active > 0 ? ` (${active})` : ''}
            </Button>
            <label className="flex items-center gap-2 text-sm text-ink-soft">
              <span className="hidden sm:inline">Sort by</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="h-10 rounded-full border border-ink/15 bg-surface px-4 text-sm font-medium text-ink outline-none focus:border-accent"
              >
                {SORTS.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex rounded-full border border-ink/15 bg-surface p-1" role="tablist" aria-label="Results view">
              {(
                [
                  ['list', 'List', LayoutList],
                  ['map', 'Map', MapIcon],
                ] as const
              ).map(([key, label, Icon]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={view === key}
                  onClick={() => setView(key)}
                  className={cn(
                    'inline-flex h-8 items-center gap-1.5 rounded-full px-4 text-sm font-medium transition',
                    view === key ? 'bg-ink text-canvas' : 'text-ink-soft hover:text-ink',
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {chips.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2">
            {chips.map((c) => (
              <li key={c.label}>
                <button
                  type="button"
                  onClick={c.remove}
                  className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1.5 text-xs font-semibold text-accent-dark transition hover:bg-accent hover:text-white"
                >
                  {c.label}
                  <X className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-8 gap-8 lg:grid lg:grid-cols-[290px_minmax(0,1fr)]">
          <aside className={cn('mb-6 lg:mb-0 lg:block', filtersOpen ? 'block' : 'hidden')}>
            <div className="lg:sticky lg:top-24">
              <FilterSidebar
                filters={filters}
                onChange={setFilters}
                priceBound={priceBound}
                prices={matches.map((h) => h.fromPrice)}
              />
            </div>
          </aside>

          <section className="space-y-6">
            {results.length > 0 && (
              <FlexStrip
                stay={stay}
                base={cheapest}
                onPick={(checkIn, checkOut) => update({ checkIn, checkOut })}
              />
            )}

            {apiLoading ? (
              <div className="flex items-center justify-center py-20">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-accent border-t-transparent" />
              </div>
            ) : results.length === 0 ? (
              <div className="rounded-[32px] border border-dashed border-ink/20 bg-surface/60 p-12 text-center">
                <SearchX className="mx-auto h-10 w-10 text-ink-mute" />
                <h2 className="mt-4 text-2xl text-ink">
                  {matches.length === 0 ? 'No stays match that search' : 'No stays match your filters'}
                </h2>
                <p className="mt-2 text-ink-soft">
                  {matches.length === 0
                    ? 'Try one of our destinations instead.'
                    : 'Loosen a filter to see more places.'}
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  {matches.length === 0 ? (
                    destinations.map((d) => (
                      <Link
                        key={d.id}
                        to={`/search?dest=${encodeURIComponent(d.name)}`}
                        className="rounded-full border border-ink/15 bg-surface px-4 py-2 text-sm font-medium hover:border-ink/40"
                      >
                        {d.name}
                      </Link>
                    ))
                  ) : (
                    <Button variant="dark" onClick={() => setFilters(defaultFilters)}>
                      Clear filters
                    </Button>
                  )}
                </div>
              </div>
            ) : view === 'list' ? (
              <div className="space-y-6">
                {results.map((h) => (
                  <HotelCard key={h.id} hotel={h} stay={stay} nights={nights} />
                ))}
              </div>
            ) : (
              <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
                <div className="hidden space-y-5 xl:block">
                  {results.map((h) => (
                    <HotelCard
                      key={h.id}
                      hotel={h}
                      stay={stay}
                      nights={nights}
                      layout="grid"
                      active={hoverId === h.id}
                      onHover={setHoverId}
                    />
                  ))}
                </div>
                <MapView
                  hotels={results}
                  stay={stay}
                  activeId={hoverId}
                  onActive={setHoverId}
                  className="h-[70vh] xl:sticky xl:top-24 xl:h-[calc(100vh-8rem)]"
                />
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
