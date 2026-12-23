import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Booking } from '@/types';
import { getHotel } from '@/lib/data';
import { addDays, todayISO } from '@/lib/dates';
import { quote } from '@/lib/pricing';

const STORAGE_KEY = 'stayly.bookings.v2';

interface BookingContextValue {
  bookings: Booking[];
  addBooking: (b: Booking) => void;
  updateBooking: (id: string, patch: Partial<Booking>) => void;
  cancelBooking: (id: string, refund: number) => void;
  getBooking: (id: string | undefined) => Booking | undefined;
}

const BookingContext = createContext<BookingContextValue | null>(null);

function seedBooking(): Booking[] {
  const hotel = getHotel('maison-lumiere');
  if (!hotel) return [];
  const room = hotel.rooms[1];
  const checkIn = addDays(todayISO(), 45);
  const checkOut = addDays(checkIn, 3);
  const q = quote(room.price, checkIn, checkOut);
  return [
    {
      id: 'seed-1',
      reference: 'STY-4K9P2X',
      hotelId: hotel.id,
      hotelName: hotel.name,
      city: hotel.city,
      country: hotel.country,
      image: hotel.images[0],
      roomId: room.id,
      roomName: room.name,
      checkIn,
      checkOut,
      nights: 3,
      guests: 2,
      guest: { firstName: 'Alex', lastName: 'Morgan', email: 'alex@example.com', phone: '+1 555 010 2030', requests: '' },
      rate: q.avg,
      subtotal: q.subtotal,
      discount: 0,
      addons: [],
      addonsTotal: 0,
      taxes: q.taxes,
      fees: q.fees,
      total: q.total,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    },
  ];
}

function load(): Booking[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as Booking[];
    }
  } catch {
    // storage unavailable: fall through to the seed
  }
  return seedBooking();
}

export function BookingProvider({ children }: { children: ReactNode }) {
  const [bookings, setBookings] = useState<Booking[]>(load);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    } catch {
      // ignore: the session still works without persistence
    }
  }, [bookings]);

  const addBooking = useCallback((b: Booking) => setBookings((prev) => [b, ...prev]), []);

  const updateBooking = useCallback(
    (id: string, patch: Partial<Booking>) => setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b))),
    []
  );

  const cancelBooking = useCallback(
    (id: string, refund: number) =>
      setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status: 'cancelled', refund } : b))),
    []
  );

  const getBooking = useCallback(
    (id: string | undefined) => (id ? bookings.find((b) => b.id === id) : undefined),
    [bookings]
  );

  const value = useMemo(
    () => ({ bookings, addBooking, updateBooking, cancelBooking, getBooking }),
    [bookings, addBooking, updateBooking, cancelBooking, getBooking]
  );

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBookings(): BookingContextValue {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error('useBookings must be used inside BookingProvider');
  return ctx;
}
