import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest, ApiError } from '../lib/api';
import { formatCentsExact, formatDate } from '../lib/format';
import type { Paginated } from '../types';

interface ApiBooking {
  id: string;
  listingId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalCents: number;
  status: 'CONFIRMED' | 'CANCELLED';
  listing?: { id: string; title: string; city: string; country: string };
}

export function BookingsPage() {
  const queryClient = useQueryClient();

  const bookingsQuery = useQuery({
    queryKey: ['bookings'],
    queryFn: () => apiRequest<Paginated<ApiBooking>>('/bookings'),
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest<{ booking: ApiBooking }>(`/bookings/${id}/cancel`, { method: 'POST', auth: true }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['bookings'] }),
  });

  return (
    <section aria-labelledby="bookings-heading">
      <h1 id="bookings-heading">My bookings</h1>

      {bookingsQuery.isPending && <p className="muted">Loading bookings…</p>}
      {bookingsQuery.isError && (
        <p className="error-text" role="alert">
          {bookingsQuery.error instanceof ApiError ? bookingsQuery.error.message : 'Could not load bookings.'}
        </p>
      )}
      {bookingsQuery.data && bookingsQuery.data.items.length === 0 && (
        <p className="muted">
          You have no bookings yet. <Link to="/">Find a place to stay</Link>.
        </p>
      )}

      {cancelMutation.isError && (
        <p className="error-text" role="alert">
          {cancelMutation.error instanceof ApiError ? cancelMutation.error.message : 'Cancellation failed.'}
        </p>
      )}

      <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: 16 }}>
        {bookingsQuery.data?.items.map((booking) => {
          const canCancel = booking.status === 'CONFIRMED';
          return (
            <li key={booking.id} className="card" style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'space-between' }}>
              <div>
                <h2 style={{ fontSize: '1.1rem', margin: '0 0 4px' }}>
                  <Link to={`/listings/${booking.listingId}`}>{booking.listing?.title ?? 'Listing'}</Link>
                </h2>
                <p className="muted" style={{ margin: 0 }}>
                  {booking.listing ? `${booking.listing.city}, ${booking.listing.country} · ` : ''}
                  {formatDate(booking.checkIn)} → {formatDate(booking.checkOut)} · {booking.guests} guest(s)
                </p>
                <p style={{ margin: '6px 0 0' }}>
                  Total {formatCentsExact(booking.totalCents)}{' '}
                  <span className={`status-pill status-${booking.status}`}>{booking.status.toLowerCase()}</span>
                </p>
              </div>
              {canCancel && (
                <button
                  type="button"
                  className="btn btn-danger"
                  disabled={cancelMutation.isPending}
                  onClick={() => {
                    if (window.confirm('Cancel this booking?')) cancelMutation.mutate(booking.id);
                  }}
                >
                  Cancel booking
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
