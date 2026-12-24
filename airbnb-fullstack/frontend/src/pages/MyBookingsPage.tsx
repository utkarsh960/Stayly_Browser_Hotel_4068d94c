import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, CalendarPlus, ChevronDown, Luggage, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import type { Booking } from '@/types';
import { cn } from '@/lib/utils';
import { getHotel, photo } from '@/lib/data';
import { formatShort, nightsBetween, todayISO } from '@/lib/dates';
import { downloadICS } from '@/lib/ics';
import { PROMOS, nightlyRate, priceAddons, quote, refundFor, roomsLeft } from '@/lib/pricing';
import { useMoney } from '@/context/PrefsContext';
import { useBookings } from '@/context/BookingContext';
import { apiRequest } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import DateRangePicker from '@/components/DateRangePicker';
import Photo from '@/components/Photo';
import PriceBreakdown from '@/components/PriceBreakdown';
import { Badge, Button, buttonClass, Modal } from '@/components/ui';

type Tab = 'upcoming' | 'cancelled';

// ── API booking shape ─────────────────────────────────────────────────────────
interface ApiBookingItem {
  id: string;
  listingId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  subtotalCents: number;
  serviceFeeCents: number;
  totalCents: number;
  status: 'CONFIRMED' | 'CANCELLED';
  createdAt: string;
  listing: { id: string; title: string; city: string; country: string; imageUrl: string | null };
}

/** Map a backend booking to the rich local Booking shape the UI renders. */
function toLocalBooking(b: ApiBookingItem): Booking {
  const nights = nightsBetween(b.checkIn, b.checkOut);
  const subtotal = b.subtotalCents / 100;
  const fees = b.serviceFeeCents / 100;
  const total = b.totalCents / 100;
  return {
    id: b.id,
    reference: `STY-${b.id.slice(0, 6).toUpperCase()}`,
    hotelId: b.listingId,
    hotelName: b.listing.title,
    city: b.listing.city,
    country: b.listing.country,
    image: b.listing.imageUrl ?? '',
    roomId: `${b.listingId}-main`,
    roomName: 'Entire place',
    checkIn: b.checkIn,
    checkOut: b.checkOut,
    nights,
    guests: b.guests,
    guest: { firstName: '', lastName: '', email: '', phone: '', requests: '' },
    rate: nights > 0 ? subtotal / nights : subtotal,
    subtotal,
    discount: 0,
    addons: [],
    addonsTotal: 0,
    taxes: 0,
    fees,
    total,
    status: b.status === 'CONFIRMED' ? 'confirmed' : 'cancelled',
    createdAt: b.createdAt,
  };
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function roomBase(b: Booking): number {
  const hotel = getHotel(b.hotelId);
  return hotel?.rooms.find((r) => r.id === b.roomId)?.price ?? b.rate;
}

function ChangeDates({ booking, onDone }: { booking: Booking; onDone: () => void }) {
  const money = useMoney();
  const { updateBooking } = useBookings();
  const [ci, setCi] = useState(booking.checkIn);
  const [co, setCo] = useState(booking.checkOut);
  const base = roomBase(booking);
  const hotel = getHotel(booking.hotelId);
  const roomIndex = hotel ? hotel.rooms.findIndex((r) => r.id === booking.roomId) : 0;
  const nights = nightsBetween(ci, co);
  const addons = priceAddons(booking.addons.map((a) => a.id), nights, booking.guests);
  const addonsTotal = addons.reduce((s, a) => s + a.price, 0);
  const q = quote(base, ci, co, { addons: addonsTotal, promoPct: booking.promo ? PROMOS[booking.promo] ?? 0 : 0 });
  const changed = ci !== booking.checkIn || co !== booking.checkOut;
  const room = hotel?.rooms.find((r) => r.id === booking.roomId);
  const soldOut = room ? roomsLeft(room, ci, roomIndex) === 0 : false;
  const diff = Math.round((q.total - booking.total) * 100) / 100;

  function apply() {
    updateBooking(booking.id, {
      checkIn: ci,
      checkOut: co,
      nights,
      rate: q.avg,
      subtotal: q.subtotal,
      discount: q.discount,
      addons,
      addonsTotal,
      taxes: q.taxes,
      fees: q.fees,
      total: q.total,
      modified: true,
    });
    toast.success('Dates updated', {
      description: `${formatShort(ci)} – ${formatShort(co)}, new total ${money(q.total)}`,
    });
    onDone();
  }

  return (
    <div className="rounded-3xl border border-ink/10 bg-surface p-5">
      <p className="text-sm font-semibold text-ink">Change dates</p>
      <div className="mt-3 rounded-2xl border border-ink/15">
        <DateRangePicker
          checkIn={ci}
          checkOut={co}
          onChange={(a, b) => { setCi(a); setCo(b); }}
          priceBase={base}
        />
      </div>
      {changed && (
        <div className="mt-4 space-y-3 text-sm">
          <p className="text-ink-soft">
            New total <strong className="text-ink">{money(q.total)}</strong>{' '}
            <span className={diff > 0 ? 'text-accent' : 'text-sage'}>
              ({diff > 0 ? '+' : ''}
              {money(diff)})
            </span>
          </p>
          {soldOut && <p className="text-red-500">This room is sold out for the new check-in date.</p>}
          <Button size="sm" disabled={soldOut || nights < 1} onClick={apply}>
            Update booking
          </Button>
        </div>
      )}
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function MyBookingsPage() {
  const money = useMoney();
  const { bookings, cancelBooking } = useBookings();
  const token = useAuthStore((s) => s.token);
  const [tab, setTab] = useState<Tab>('upcoming');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [toCancel, setToCancel] = useState<Booking | null>(null);

  // Live bookings from the backend (when the user is signed in).
  const [apiBookings, setApiBookings] = useState<Booking[]>([]);

  useEffect(() => {
    if (!token) return;
    apiRequest<{ items: ApiBookingItem[] }>('/bookings', { auth: true })
      .then((data) => setApiBookings(data.items.map(toLocalBooking)))
      .catch(() => { /* backend unavailable – show local bookings only */ });
  }, [token]);

  // Merge: API bookings first, then any local-only bookings not already in the API list.
  const merged: Booking[] = [
    ...apiBookings,
    ...bookings.filter((b) => !apiBookings.some((a) => a.id === b.id)),
  ];

  const upcoming = merged.filter((b) => b.status === 'confirmed');
  const cancelled = merged.filter((b) => b.status === 'cancelled');
  const list = tab === 'upcoming' ? upcoming : cancelled;

  const refundNow = toCancel
    ? refundFor(toCancel.total, nightlyRate(roomBase(toCancel), toCancel.checkIn), toCancel.checkIn)
    : 0;
  const full = toCancel ? refundNow === toCancel.total : true;

  function confirmCancel() {
    if (!toCancel) return;
    // Optimistically update local state.
    cancelBooking(toCancel.id, refundNow);
    // Fire-and-forget to the backend for real bookings.
    if (token) {
      apiRequest(`/bookings/${toCancel.id}/cancel`, { method: 'POST', auth: true }).catch(() => {});
    }
    toast.success(`Booking ${toCancel.reference} cancelled`, {
      description: `${money(refundNow)} will be refunded in 3–5 days.`,
    });
    setToCancel(null);
    setExpanded(null);
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-5xl text-ink sm:text-6xl">My bookings</h1>
      <p className="mt-3 text-ink-soft">
        View a stay, change its dates, or cancel it.
        {!token && (
          <span className="ml-2 text-accent">
            <Link to="/login" className="underline">Sign in</Link> to sync your bookings across devices.
          </span>
        )}
      </p>

      <div className="mt-8 inline-flex rounded-full border border-ink/15 bg-surface p-1" role="tablist">
        {(
          [
            ['upcoming', `Upcoming (${upcoming.length})`],
            ['cancelled', `Cancelled (${cancelled.length})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={cn(
              'h-9 rounded-full px-5 text-sm font-medium transition',
              tab === key ? 'bg-ink text-canvas' : 'text-ink-soft hover:text-ink',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="mt-8 rounded-[32px] border border-dashed border-ink/20 bg-surface/60 p-14 text-center">
          <Luggage className="mx-auto h-10 w-10 text-ink-mute" />
          <h2 className="mt-4 text-2xl text-ink">
            {tab === 'upcoming' ? 'No upcoming trips' : 'Nothing cancelled'}
          </h2>
          <p className="mt-2 text-ink-soft">
            {tab === 'upcoming'
              ? 'When you book a stay it will show up here.'
              : 'Stays you cancel will be listed here.'}
          </p>
          {tab === 'upcoming' && (
            <Link to="/search" className={buttonClass({ className: 'mt-6' })}>
              Find a stay
            </Link>
          )}
        </div>
      ) : (
        <ul className="mt-8 space-y-5">
          {list.map((b) => {
            const open = expanded === b.id;
            const nights = nightsBetween(b.checkIn, b.checkOut);
            const past = b.checkOut < todayISO();
            return (
              <li key={b.id} className="rounded-[32px] bg-surface shadow-card">
                <div className="grid md:grid-cols-[250px_1fr]">
                  <div className="overflow-hidden rounded-t-[32px] md:rounded-l-[32px] md:rounded-tr-none">
                    <Photo
                      src={b.image ? b.image : photo(b.image, 600)}
                      alt={b.hotelName}
                      className={cn('aspect-[16/10] md:aspect-auto md:h-full', b.status === 'cancelled' && 'grayscale')}
                    />
                  </div>
                  <div className="p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h2 className="text-2xl text-ink">{b.hotelName}</h2>
                        <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-soft">
                          <MapPin className="h-4 w-4 text-accent" />
                          {b.city}, {b.country}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="flex justify-end gap-1.5">
                          {b.modified && <Badge tone="accent">Changed</Badge>}
                          {b.status === 'confirmed' ? (
                            <Badge tone="green">{past ? 'Completed' : 'Confirmed'}</Badge>
                          ) : (
                            <Badge tone="red">Cancelled</Badge>
                          )}
                        </div>
                        <p className="mt-2 font-mono text-sm font-semibold tracking-wider text-ink">
                          {b.reference}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-soft">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="h-4 w-4 text-ink-mute" />
                        {formatShort(b.checkIn)} – {formatShort(b.checkOut)} ({nights}{' '}
                        {nights === 1 ? 'night' : 'nights'})
                      </span>
                      <span>{b.roomName}</span>
                      <span className="font-semibold text-ink">{money(b.total)}</span>
                      {b.status === 'cancelled' && b.refund !== undefined && (
                        <span className="text-sage">Refunded {money(b.refund)}</span>
                      )}
                    </div>

                    <div className="mt-5 flex flex-wrap gap-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setExpanded(open ? null : b.id)}
                        aria-expanded={open}
                      >
                        {open ? 'Hide details' : 'View details'}
                        <ChevronDown className={cn('h-4 w-4 transition', open && 'rotate-180')} />
                      </Button>
                      {b.status === 'confirmed' ? (
                        <>
                          <Button variant="outline" size="sm" onClick={() => downloadICS(b)}>
                            <CalendarPlus className="h-4 w-4" />
                            Calendar
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-500 hover:bg-red-500/10"
                            onClick={() => setToCancel(b)}
                          >
                            Cancel stay
                          </Button>
                        </>
                      ) : (
                        <Link
                          to={`/hotels/${b.hotelId}`}
                          className={buttonClass({ variant: 'dark', size: 'sm' })}
                        >
                          Book again
                        </Link>
                      )}
                    </div>
                  </div>
                </div>

                {open && (
                  <div className="grid gap-8 rounded-b-[32px] border-t border-ink/10 bg-sunken/60 p-6 animate-in fade-in slide-in-from-top-2 sm:grid-cols-2 sm:p-8">
                    <div className="space-y-5">
                      <div className="space-y-2 text-sm">
                        <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-ink-mute">
                          Guest
                        </h3>
                        {b.guest.firstName ? (
                          <>
                            <p className="font-medium text-ink">
                              {b.guest.firstName} {b.guest.lastName}
                            </p>
                            <p className="text-ink-soft">{b.guest.email}</p>
                            <p className="text-ink-soft">{b.guest.phone}</p>
                          </>
                        ) : (
                          <p className="text-ink-soft">
                            {b.guests} {b.guests === 1 ? 'guest' : 'guests'}
                          </p>
                        )}
                        {b.guest.requests && (
                          <p className="italic text-ink-soft">"{b.guest.requests}"</p>
                        )}
                      </div>
                      {b.status === 'confirmed' && !past && (
                        <ChangeDates booking={b} onDone={() => setExpanded(null)} />
                      )}
                    </div>
                    <PriceBreakdown
                      nights={b.nights}
                      avg={b.rate}
                      subtotal={b.subtotal}
                      discount={b.discount}
                      promo={b.promo}
                      addons={b.addons}
                      taxes={b.taxes}
                      fees={b.fees}
                      total={b.total}
                    />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <Modal open={!!toCancel} onClose={() => setToCancel(null)} title="Cancel this stay?">
        {toCancel && (
          <>
            <p className="text-ink-soft">
              {toCancel.hotelName}, {formatShort(toCancel.checkIn)} – {formatShort(toCancel.checkOut)}.{' '}
              {full ? (
                <>
                  Free cancellation applies, so you get a full refund of{' '}
                  <span className="font-semibold text-ink">{money(refundNow)}</span>.
                </>
              ) : (
                <>
                  This is inside the 48-hour window, so the first night is kept. You will get{' '}
                  <span className="font-semibold text-ink">{money(refundNow)}</span> back.
                </>
              )}
            </p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={() => setToCancel(null)}>
                Keep my stay
              </Button>
              <Button variant="danger" onClick={confirmCancel}>
                Yes, cancel it
              </Button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
