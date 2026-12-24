import { apiRequest } from './api';
import type { Hotel, Review } from '../types';

// Shape returned by GET /api/listings (backend/src/modules/listings/listings.routes.ts).
export interface ApiListing {
  id: string;
  title: string;
  description: string;
  city: string;
  country: string;
  pricePerNightCents: number;
  maxGuests: number;
  imageUrl: string | null;
  createdAt: string;
  host: { id: string; name: string };
  rating?: number | null;
  reviewCount?: number;
}

export interface ApiListingPage {
  items: ApiListing[];
  total: number;
  page: number;
  limit: number;
}

export interface ApiReview {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  author: { id: string; name: string };
}

export interface ListingQuery {
  city?: string;
  guests?: number;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
}

function toQueryString(q: ListingQuery): string {
  const params = new URLSearchParams();
  if (q.city) params.set('city', q.city);
  if (q.guests) params.set('guests', String(q.guests));
  if (q.minPrice !== undefined) params.set('minPrice', String(q.minPrice));
  if (q.maxPrice !== undefined) params.set('maxPrice', String(q.maxPrice));
  if (q.page) params.set('page', String(q.page));
  if (q.limit) params.set('limit', String(q.limit));
  const s = params.toString();
  return s ? `?${s}` : '';
}

/** Maps an API review onto the Review shape the detail page renders. */
export function toReview(r: ApiReview): Review {
  return {
    id: r.id,
    author: r.author.name,
    country: '',
    rating: r.rating,
    date: r.createdAt,
    title: '',
    text: r.comment,
    trip: 'Couple',
  };
}

/**
 * Maps an API listing onto the mock-data Hotel shape so existing pages
 * keep rendering. Fields the API does not store (amenities, POIs, room
 * variety, coordinates) are left empty rather than invented.
 */
export function toHotel(l: ApiListing, reviews: Review[] = []): Hotel {
  const price = Math.round(l.pricePerNightCents / 100);
  const image = l.imageUrl ?? '';
  const rating = l.rating ?? 0;
  return {
    id: l.id,
    name: l.title,
    destination: l.country,
    city: l.city,
    country: l.country,
    tagline: `Hosted by ${l.host.name}`,
    description: l.description,
    highlights: [],
    stars: 0,
    rating,
    reviewCount: l.reviewCount ?? reviews.length,
    fromPrice: price,
    images: image ? [image] : [],
    amenities: [],
    vibes: [],
    rooms: [
      {
        id: `${l.id}-main`,
        name: 'Entire place',
        beds: '',
        size: 0,
        sleeps: l.maxGuests,
        price,
        perks: [],
        image,
      },
    ],
    reviews,
    pois: [],
    lat: 0,
    lng: 0,
    badge: undefined,
  };
}

export async function fetchListings(q: ListingQuery = {}): Promise<ApiListingPage> {
  return apiRequest<ApiListingPage>(`/listings${toQueryString(q)}`);
}

export async function fetchListingHotel(id: string): Promise<Hotel> {
  const [{ listing }, { items }] = await Promise.all([
    apiRequest<{ listing: ApiListing }>(`/listings/${encodeURIComponent(id)}`),
    apiRequest<{ items: ApiReview[] }>(`/listings/${encodeURIComponent(id)}/reviews`),
  ]);
  return toHotel(listing, items.map(toReview));
}
