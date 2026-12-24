export type Amenity =
  | 'wifi'
  | 'pool'
  | 'spa'
  | 'breakfast'
  | 'parking'
  | 'gym'
  | 'restaurant'
  | 'bar'
  | 'beach'
  | 'ac'
  | 'airport'
  | 'pets';

export type Vibe = 'beach' | 'city' | 'wellness' | 'romantic' | 'culture' | 'family' | 'nature';

export type TripType = 'Couple' | 'Family' | 'Solo' | 'Friends';

export interface Room {
  id: string;
  name: string;
  beds: string;
  size: number;
  sleeps: number;
  price: number;
  perks: string[];
  image: string;
}

export interface Review {
  id: string;
  author: string;
  country: string;
  rating: number;
  date: string;
  title: string;
  text: string;
  trip: TripType;
}

export interface Poi {
  name: string;
  km: number;
  kind: 'sight' | 'food' | 'transit' | 'nature';
}

export interface Hotel {
  id: string;
  name: string;
  destination: string;
  city: string;
  country: string;
  tagline: string;
  description: string;
  highlights: string[];
  stars: number;
  rating: number;
  reviewCount: number;
  fromPrice: number;
  images: string[];
  amenities: Amenity[];
  vibes: Vibe[];
  rooms: Room[];
  reviews: Review[];
  pois: Poi[];
  lat: number;
  lng: number;
  badge?: string;
}

export interface Destination {
  id: string;
  name: string;
  country: string;
  image: string;
  blurb: string;
  pois: Poi[];
}

export interface GuestDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  requests: string;
}

export interface BookedAddon {
  id: string;
  label: string;
  price: number;
}

export interface Booking {
  id: string;
  reference: string;
  hotelId: string;
  hotelName: string;
  city: string;
  country: string;
  image: string;
  roomId: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  guest: GuestDetails;
  rate: number;
  subtotal: number;
  discount: number;
  promo?: string;
  addons: BookedAddon[];
  addonsTotal: number;
  taxes: number;
  fees: number;
  total: number;
  status: 'confirmed' | 'cancelled';
  modified?: boolean;
  refund?: number;
  createdAt: string;
}

/** Auth types used by the backend API */
export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: 'GUEST' | 'HOST';
}

/** Alias kept for auth-store compatibility */
export type User = AuthUser;

export interface LoginResponse {
  token: string;
  user: AuthUser;
}

/** Legacy alias — prefer LoginResponse */
export type AuthResponse = LoginResponse;

// ── API response shapes ───────────────────────────────────────────────────────
// Used by the original scaffold pages (ListingCard, BookingsPage, ListingPage).
// Keep these separate from the design-system Hotel/Room/Review/Booking shapes.

export interface ListingSummary {
  id: string;
  title: string;
  city: string;
  country: string;
  pricePerNightCents: number;
  imageUrl: string | null;
  host: { id: string; name: string };
}

export interface ListingDetail extends ListingSummary {
  description: string;
  maxGuests: number;
  rating: number | null;
  reviewCount: number;
}

export interface Paginated<T> {
  items: T[];
  total?: number;
  page?: number;
  limit?: number;
}
