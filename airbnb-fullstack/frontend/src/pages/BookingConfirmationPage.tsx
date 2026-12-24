import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CalendarDays, CalendarPlus, Check, Copy, Mail, MapPin, Share2, Users } from 'lucide-react';
import { toast } from 'sonner';
import { photo } from '@/lib/data';
import { addDays, formatLong } from '@/lib/dates';
import { downloadICS } from '@/lib/ics';
import { useBookings } from '@/context/BookingContext';
import Photo from '@/components/Photo';
import PriceBreakdown from '@/components/PriceBreakdown';
import { buttonClass, Button } from '@/components/ui';

const CONFETTI = ['#C9582B', '#E9A07F', '#F2C94C', '#5E7A5B', '#F7E4D8', '#8E6C58'];

function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 46 }, (_, i) => ({
        id: i,
        left: Math.round((i * 97) % 100),
        delay: ((i * 53) % 90) / 100,
        dx: ((i * 37) % 160) - 80,
        color: CONFETTI[i % CONFETTI.length],
        size: 6 + (i % 5) * 2,
      })),
    []
  );
  return (
    <div className="pointer-events-none fixed inset-0 z-[80] overflow-hidden" aria-hidden>
      {pieces.map((p) => (
        <span
          key={p.id}
          className="absolute top-0 animate-confetti rounded-[2px]"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 1.6,
            background: p.color,
            animationDelay: `${p.delay}s`,
            ['--dx' as string]: `${p.dx}px`,
          }}
        />
      ))}
    </div>
  );
}

export default function BookingConfirmationPage() {
  const { bookingId } = useParams();
  const { getBooking } = useBookings();
  const booking = getBooking(bookingId);

  if (!booking) {
    return (
      <div className="mx-auto max-w-xl px-4 py-32 text-center">
        <h1 className="text-4xl text-ink">We could not find that booking</h1>
        <p className="mt-3 text-ink-soft">Check your bookings to see everything you have reserved.</p>
        <Link to="/bookings" className={buttonClass({ className: 'mt-8' })}>
          My bookings
        </Link>
      </div>
    );
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(booking.reference);
      toast.success('Reference copied');
    } catch {
      toast('Select the reference to copy it');
    }
  };

  const share = async () => {
    const text = `I am staying at ${booking.hotelName} in ${booking.city}, ${formatLong(booking.checkIn)}.`;
    try {
      if (navigator.share) await navigator.share({ title: 'My Stayly trip', text });
      else {
        await navigator.clipboard.writeText(text);
        toast.success('Trip details copied');
      }
    } catch {
      // share dismissed
    }
  };

  const freeUntil = addDays(booking.checkIn, -2);
  const timeline = [
    { label: 'Booked', date: new Date(booking.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }), note: 'Confirmation sent' },
    { label: 'Free cancellation ends', date: formatLong(freeUntil), note: '48 hours before check-in' },
    { label: 'Check-in', date: formatLong(booking.checkIn), note: 'From 3 pm' },
    { label: 'Check-out', date: formatLong(booking.checkOut), note: 'By 11 am' },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      {booking.status === 'confirmed' && <Confetti />}
      <div className="text-center">
        <span className="mx-auto flex h-24 w-24 animate-pop-in items-center justify-center rounded-full bg-sage text-white shadow-lift">
          <Check className="h-12 w-12" strokeWidth={3} />
        </span>
        <h1 className="mt-8 animate-fade-up text-5xl text-ink sm:text-7xl">You are going to {booking.city.split(',').pop()?.trim()}.</h1>
        <p className="mx-auto mt-4 flex max-w-md items-center justify-center gap-2 text-ink-soft">
          <Mail className="h-4 w-4" />
          Confirmation sent to {booking.guest.email}
        </p>
      </div>

      <div className="mx-auto mt-10 max-w-md rounded-[32px] border-2 border-dashed border-accent/50 bg-accent-soft p-6 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent-dark">Booking reference</p>
        <p className="mt-2 font-display text-5xl tracking-wider text-ink" data-testid="booking-reference">
          {booking.reference}
        </p>
        <button type="button" onClick={copy} className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-accent-dark hover:underline">
          <Copy className="h-4 w-4" />
          Copy
        </button>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="overflow-hidden rounded-[32px] bg-surface shadow-card">
          <Photo src={photo(booking.image, 1000)} alt={booking.hotelName} className="aspect-[16/8]" />
          <div className="space-y-5 p-6 sm:p-8">
            <div>
              <h2 className="text-3xl text-ink">{booking.hotelName}</h2>
              <p className="mt-1 flex items-center gap-1.5 text-ink-soft">
                <MapPin className="h-4 w-4 text-accent" />
                {booking.city}, {booking.country}
              </p>
            </div>
            <div className="grid gap-4 text-sm sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <CalendarDays className="mt-0.5 h-5 w-5 text-accent" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-ink-mute">Dates</p>
                  <p className="font-medium text-ink">
                    {formatLong(booking.checkIn)} - {formatLong(booking.checkOut)}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Users className="mt-0.5 h-5 w-5 text-accent" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-ink-mute">Guests</p>
                  <p className="font-medium text-ink">
                    {booking.guest.firstName} {booking.guest.lastName} + {booking.guests - 1}
                  </p>
                </div>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-ink-mute">Room</p>
                <p className="font-medium text-ink">{booking.roomName}</p>
              </div>
            </div>
            <div className="border-t border-ink/10 pt-5">
              <PriceBreakdown nights={booking.nights} avg={booking.rate} subtotal={booking.subtotal} discount={booking.discount} promo={booking.promo} addons={booking.addons} taxes={booking.taxes} fees={booking.fees} total={booking.total} />
            </div>
          </div>
        </div>

        <aside className="space-y-6">
          <div className="rounded-[32px] bg-surface p-6 shadow-card">
            <h3 className="text-xl text-ink">Your itinerary</h3>
            <ol className="relative mt-5 space-y-6 border-l border-ink/15 pl-6">
              {timeline.map((t, i) => (
                <li key={t.label} className="relative">
                  <span className={`absolute -left-[31px] top-1 h-3 w-3 rounded-full border-2 border-surface ${i === 0 ? 'bg-sage' : 'bg-accent'}`} />
                  <p className="text-sm font-semibold text-ink">{t.label}</p>
                  <p className="text-sm text-ink-soft">{t.date}</p>
                  <p className="text-xs text-ink-mute">{t.note}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="grid gap-3">
            <Button variant="dark" size="lg" onClick={() => downloadICS(booking)}>
              <CalendarPlus className="h-5 w-5" />
              Add to calendar
            </Button>
            <Button variant="outline" size="lg" onClick={share}>
              <Share2 className="h-5 w-5" />
              Share trip
            </Button>
          </div>
        </aside>
      </div>

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link to="/bookings" className={buttonClass({ size: 'lg' })}>
          View my bookings
        </Link>
        <Link to="/" className={buttonClass({ variant: 'outline', size: 'lg' })}>
          Back to home
        </Link>
      </div>
    </div>
  );
}
