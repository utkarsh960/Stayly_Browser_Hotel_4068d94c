import { Link } from 'react-router-dom';
import type { ListingSummary } from '../types';
import { formatCents } from '../lib/format';

interface ListingCardProps {
  listing: ListingSummary;
}

export function ListingCard({ listing }: ListingCardProps) {
  return (
    <Link to={`/listings/${listing.id}`} className="listing-card">
      {listing.imageUrl ? (
        <img
          src={`${listing.imageUrl}?w=800&auto=format`}
          alt={`Photo of ${listing.title}`}
          loading="lazy"
        />
      ) : (
        <div className="muted" role="img" aria-label="No photo available">
          No photo
        </div>
      )}
      <h3>{listing.title}</h3>
      <p className="muted">
        {listing.city}, {listing.country}
      </p>
      <p>
        <strong>{formatCents(listing.pricePerNightCents)}</strong> night
      </p>
    </Link>
  );
}
