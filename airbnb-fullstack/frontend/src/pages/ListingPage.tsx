import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest, ApiError } from '../lib/api';
import { formatCents, formatCentsExact, formatDate } from '../lib/format';
import { useAuthStore } from '../store/auth';
import type { ListingDetail } from '../types';

/** Local API shapes – different from the design-system Review/Booking types */
interface ApiReview {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  author: { id: string; name: string };
}

interface ApiBooking {
  id: string;
  listingId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalCents: number;
  status: string;
}

interface ListingResponse {
  listing: ListingDetail;
}

interface ReviewsResponse {
  items: ApiReview[];
}

interface BookingResponse {
  booking: ApiBooking;
}

function errorMessage(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  return 'Something went wrong. Please try again.';
}

export function ListingPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const token = useAuthStore((s) => s.token);

  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(1);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<ApiBooking | null>(null);

  const listingQuery = useQuery({
    queryKey: ['listing', id],
    queryFn: () => apiRequest<ListingResponse>(`/listings/${id}`),
    enabled: Boolean(id),
  });

  const reviewsQuery = useQuery({
    queryKey: ['listing', id, 'reviews'],
    queryFn: () => apiRequest<ReviewsResponse>(`/listings/${id}/reviews`),
    enabled: Boolean(id),
  });

  const bookMutation = useMutation({
    mutationFn: (payload: { listingId: string; checkIn: string; checkOut: string; guests: number }) =>
      apiRequest<BookingResponse>('/bookings', { method: 'POST', body: payload, auth: true }),
    onSuccess: (data) => {
      setBookingError(null);
      setConfirmed(data.booking);
      void queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
    onError: (err) => setBookingError(errorMessage(err)),
  });

  if (listingQuery.isPending) return <p className="muted">Loading stay…</p>;
  if (listingQuery.isError || !listingQuery.data) {
    return (
      <p className="error-text" role="alert">
        {listingQuery.isError ? errorMessage(listingQuery.error) : 'Listing not found'}
      </p>
    );
  }

  const listing = listingQuery.data.listing;

  const onBook = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBookingError(null);
    if (!token) {
      navigate('/login', { state: { from: `/listings/${id}` } });
      return;
    }
    if (!checkIn || !checkOut) {
      setBookingError('Choose both check-in and check-out dates.');
      return;
    }
    if (checkOut <= checkIn) {
      setBookingError('Check-out must be after check-in.');
      return;
    }
    bookMutation.mutate({ listingId: listing.id, checkIn, checkOut, guests });
  };

  return (
    <article>
      <h1>{listing.title}</h1>
      <p className="muted">
        {listing.city}, {listing.country} · hosted by {listing.host.name} · up to {listing.maxGuests} guests
        {listing.rating !== null && (
          <>
            {' '}· ★ {listing.rating.toFixed(1)} ({listing.reviewCount} reviews)
          </>
        )}
      </p>

      {listing.imageUrl && (
        <img
          src={`${listing.imageUrl}?w=1200&auto=format`}
          alt={`Photo of ${listing.title}`}
          style={{ width: '100%', maxHeight: 460, objectFit: 'cover', borderRadius: 16, margin: '16px 0' }}
        />
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(260px, 1fr)', gap: 32 }}>
        <div>
          <p style={{ whiteSpace: 'pre-line' }}>{listing.description}</p>

          <h2>Reviews</h2>
          {reviewsQuery.isPending && <p className="muted">Loading reviews…</p>}
          {reviewsQuery.data && reviewsQuery.data.items.length === 0 && (
            <p className="muted">No reviews yet.</p>
          )}
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {reviewsQuery.data?.items.map((review) => (
              <li key={review.id} className="card" style={{ marginBottom: 12 }}>
                <strong>{review.author.name}</strong>{' '}
                <span className="muted">· ★ {review.rating} · {formatDate(review.createdAt.slice(0, 10))}</span>
                <p>{review.comment}</p>
              </li>
            ))}
          </ul>
        </div>

        <aside className="card" aria-label="Booking">
          <p>
            <strong>{formatCents(listing.pricePerNightCents)}</strong> night
          </p>

          {confirmed ? (
            <div role="status">
              <p className="success-text">
                Booked! {formatDate(confirmed.checkIn)} → {formatDate(confirmed.checkOut)}
              </p>
              <p>Total: {formatCentsExact(confirmed.totalCents)} (includes service fee)</p>
              <Link to="/bookings">View my bookings</Link>
            </div>
          ) : (
            <form onSubmit={onBook} noValidate>
              <div className="field">
                <label htmlFor="checkIn">Check-in</label>
                <input
                  id="checkIn"
                  type="date"
                  value={checkIn}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => setCheckIn(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="checkOut">Check-out</label>
                <input
                  id="checkOut"
                  type="date"
                  value={checkOut}
                  min={checkIn || new Date().toISOString().slice(0, 10)}
                  onChange={(e) => setCheckOut(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="guests-input">Guests</label>
                <input
                  id="guests-input"
                  type="number"
                  min={1}
                  max={listing.maxGuests}
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                />
              </div>
              {bookingError && (
                <p className="error-text" role="alert">
                  {bookingError}
                </p>
              )}
              <button type="submit" className="btn btn-brand" style={{ width: '100%' }} disabled={bookMutation.isPending}>
                {bookMutation.isPending ? 'Booking…' : token ? 'Reserve' : 'Log in to reserve'}
              </button>
            </form>
          )}
        </aside>
      </div>
    </article>
  );
}
