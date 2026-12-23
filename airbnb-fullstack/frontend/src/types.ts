export interface User {
  id: string;
  email: string;
  name: string;
}

export interface ListingSummary {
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
}

export interface ListingDetail extends ListingSummary {
  rating: number | null;
  reviewCount: number;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export interface Review {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  author: { id: string; name: string };
}

export type BookingStatus = 'CONFIRMED' | 'CANCELLED';

export interface Booking {
  id: string;
  listingId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  subtotalCents: number;
  serviceFeeCents: number;
  totalCents: number;
  status: BookingStatus;
  createdAt: string;
  listing?: { id: string; title: string; city: string; country: string; imageUrl: string | null };
}

export interface AuthResponse {
  user: User;
  token: string;
}
