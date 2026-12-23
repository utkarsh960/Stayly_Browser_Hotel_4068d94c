import { useState, type FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../lib/api';
import { ListingCard } from '../components/ListingCard';
import type { ListingSummary, Paginated } from '../types';

interface Filters {
  city: string;
  guests: string;
  maxPrice: string;
}

const EMPTY_FILTERS: Filters = { city: '', guests: '', maxPrice: '' };

function buildQuery(filters: Filters, page: number): string {
  const params = new URLSearchParams({ page: String(page), limit: '12' });
  if (filters.city.trim()) params.set('city', filters.city.trim());
  if (filters.guests) params.set('guests', filters.guests);
  if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);
  return `/listings?${params.toString()}`;
}

export function HomePage() {
  const [draft, setDraft] = useState<Filters>(EMPTY_FILTERS);
  const [applied, setApplied] = useState<Filters>(EMPTY_FILTERS);
  const [page, setPage] = useState(1);

  const query = useQuery({
    queryKey: ['listings', applied, page],
    queryFn: () => apiRequest<Paginated<ListingSummary>>(buildQuery(applied, page)),
    placeholderData: (previous) => previous,
  });

  const totalPages = query.data ? Math.max(1, Math.ceil(query.data.total / query.data.limit)) : 1;

  const onSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setApplied(draft);
    setPage(1);
  };

  return (
    <section aria-labelledby="home-heading">
      <h1 id="home-heading" className="visually-hidden">
        Find a place to stay
      </h1>

      <form className="search-bar" onSubmit={onSearch} role="search" aria-label="Search listings">
        <label className="visually-hidden" htmlFor="city">
          City
        </label>
        <input
          id="city"
          name="city"
          placeholder="Where to? (city)"
          value={draft.city}
          onChange={(e) => setDraft({ ...draft, city: e.target.value })}
        />
        <label className="visually-hidden" htmlFor="guests">
          Guests
        </label>
        <input
          id="guests"
          name="guests"
          type="number"
          min={1}
          max={16}
          placeholder="Guests"
          value={draft.guests}
          onChange={(e) => setDraft({ ...draft, guests: e.target.value })}
        />
        <label className="visually-hidden" htmlFor="maxPrice">
          Maximum price per night in dollars
        </label>
        <input
          id="maxPrice"
          name="maxPrice"
          type="number"
          min={0}
          placeholder="Max $ / night"
          value={draft.maxPrice}
          onChange={(e) => setDraft({ ...draft, maxPrice: e.target.value })}
        />
        <button type="submit" className="btn btn-brand">
          Search
        </button>
      </form>

      {query.isPending && <p className="muted">Loading listings…</p>}
      {query.isError && (
        <p className="error-text" role="alert">
          Could not load listings. {query.error instanceof Error ? query.error.message : ''}
        </p>
      )}
      {query.data && query.data.items.length === 0 && (
        <p className="muted">No stays match your search. Try different filters.</p>
      )}

      <div className="grid">
        {query.data?.items.map((listing) => (
          <ListingCard key={listing.id} listing={listing} />
        ))}
      </div>

      {query.data && totalPages > 1 && (
        <nav className="search-bar" aria-label="Pagination" style={{ marginTop: 24, justifyContent: 'center' }}>
          <button
            type="button"
            className="btn btn-ghost"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </button>
          <span className="muted" aria-live="polite">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            className="btn btn-ghost"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </nav>
      )}
    </section>
  );
}
