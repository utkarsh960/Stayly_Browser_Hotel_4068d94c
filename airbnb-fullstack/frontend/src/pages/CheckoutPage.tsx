import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CalendarDays, Check, ChevronLeft, CreditCard, Lock, MapPin, Tag, Users } from 'lucide-react';
import { toast } from 'sonner';
import type { Booking, GuestDetails } from '@/types';
import { cn } from '@/lib/utils';
import { getHotel, photo } from '@/lib/data';
import { formatLong, nightsBetween } from '@/lib/dates';
import { ADDONS, PROMOS, priceAddons, quote, roomsLeft } from '@/lib/pricing';
import { readStay, stayQuery } from '@/lib/search';
import { useMoney } from '@/context/PrefsContext';
import { useBookings } from '@/context/BookingContext';
import { apiRequest } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import Photo from '@/components/Photo';
import PriceBreakdown from '@/components/PriceBreakdown';
import { Stars } from '@/components/StarRating';
import { Button, buttonClass, Field } from '@/components/ui';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function makeReference(): string {
  let out = '';
  for (let i = 0; i < 6; i++) out += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  return `STY-${out}`;
}

type Errors = Partial<Record<keyof GuestDetails | 'terms', string>>;
const STEPS = ['Your details', 'Extras', 'Review'];

export default function CheckoutPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const money = useMoney();
  const { addBooking } = useBookings();
  const token = useAuthStore((s) => s.token);

  const hotel = getHotel(params.get('hotel'));
  const roomIndex = hotel ? hotel.rooms.findIndex((r) => r.id === params.get('room')) : -1;
  const room = hotel && roomIndex >= 0 ? hotel.rooms[roomIndex] : undefined;
  const stay = useMemo(() => readStay(params), [params]);
  const nights = nightsBetween(stay.checkIn, stay.checkOut);

  const [step, setStep] = useState(1);
  const [form, setForm] = useState<GuestDetails>({ firstName: '', lastName: '', email: '', phone: '', requests: '' });
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [addonIds, setAddonIds] = useState<string[]>([]);
  const [promoInput, setPromoInput] = useState('');
  const [promo, setPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState('');
  const [pay, setPay] = useState<'property' | 'online'>('property');
  const [submitting, setSubmitting] = useState(false);

  if (!hotel || !room) {
    return (
      <div className="mx-auto max-w-xl px-4 py-32 text-center">
        <h1 className="text-4xl text-ink">Nothing to check out yet</h1>
        <p className="mt-3 text-ink-soft">Pick a hotel and a room first, then come back here to finish your booking.</p>
        <Link to="/search" className={buttonClass({ className: 'mt-8' })}>
          Browse stays
        </Link>
      </div>
    );
  }

  const left = roomsLeft(room, stay.checkIn, roomIndex);
  const addons = priceAddons(addonIds, nights, stay.guests);
  const addonsTotal = addons.reduce((s, a) => s + a.price, 0);
  const promoPct = promo ? PROMOS[promo] : 0;
  const q = quote(room.price, stay.checkIn, stay.checkOut, { addons: addonsTotal, promoPct });
  const backHref = `/hotels/${hotel.id}?${stayQuery(stay)}`;
  const unavailable = left === 0 || stay.guests > room.sleeps;

  const set = (key: keyof GuestDetails) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };

  function validateDetails(): Errors {
    const er: Errors = {};
    if (!form.firstName.trim()) er.firstName = 'Please enter your first name';
    if (!form.lastName.trim()) er.lastName = 'Please enter your last name';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) er.email = 'Enter a valid email address';
    if (form.phone.replace(/\D/g, '').length < 7) er.phone = 'Enter a phone number with at least 7 digits';
    return er;
  }

  function next() {
    if (step === 1) {
      const er = validateDetails();
      setErrors(er);
      if (Object.keys(er).length > 0) {
        window.setTimeout(() => document.querySelector('[data-error="true"]')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 30);
        return;
      }
    }
    setStep((s) => Math.min(3, s + 1));
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function back() {
    setStep((s) => Math.max(1, s - 1));
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function applyPromo() {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (PROMOS[code]) {
      setPromo(code);
      setPromoError('');
      toast.success(`Promo ${code} applied`, { description: `${Math.round(PROMOS[code] * 100)}% off your room` });
    } else {
      setPromo(null);
      setPromoError('That code is not valid. Try STAYLY10.');
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (step < 3) {
      next();
      return;
    }
    if (!hotel || !room || unavailable || submitting) return;
    if (!terms) {
      setErrors({ terms: 'Please accept the booking conditions to continue' });
      return;
    }
    setSubmitting(true);
    const booking: Booking = {
      id: `b${Date.now().toString(36)}`,
      reference: makeReference(),
      hotelId: hotel.id,
      hotelName: hotel.name,
      city: hotel.city,
      country: hotel.country,
      image: hotel.images[0],
      roomId: room.id,
      roomName: room.name,
      checkIn: stay.checkIn,
      checkOut: stay.checkOut,
      nights,
      guests: stay.guests,
      guest: { ...form },
      rate: q.avg,
      subtotal: q.subtotal,
      discount: q.discount,
      promo: promo ?? undefined,
      addons,
      addonsTotal,
      taxes: q.taxes,
      fees: q.fees,
      total: q.total,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };
    window.setTimeout(() => {
      addBooking(booking);
      // Fire-and-forget: persist to backend when the guest is signed in.
      // Falls through silently for mock-data hotel IDs.
      if (token) {
        apiRequest('/bookings', {
          method: 'POST',
          auth: true,
          body: {
            listingId: hotel.id,
            checkIn: stay.checkIn,
            checkOut: stay.checkOut,
            guests: stay.guests,
          },
        }).catch(() => { /* local booking is confirmed regardless */ });
      }
      navigate(`/confirmation/${booking.id}`);
    }, 900);
  }

  const textarea =
    'w-full rounded-xl border border-ink/15 bg-surface px-4 py-3 text-[15px] text-ink outline-none transition placeholder:text-ink-mute/60 focus:border-accent focus:ring-4 focus:ring-accent/15';
  const card = 'rounded-[28px] bg-surface p-6 shadow-card sm:p-8';

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link to={backHref} className="inline-flex items-center gap-1 text-sm font-medium text-ink-soft hover:text-accent">
        <ChevronLeft className="h-4 w-4" />
        Back to {hotel.name}
      </Link>

      <h1 className="mt-4 text-4xl text-ink sm:text-6xl">Complete your booking</h1>

      <ol className="mt-8 grid max-w-2xl grid-cols-3 gap-3" aria-label="Checkout steps">
        {STEPS.map((label, i) => {
          const n = i + 1;
          const done = step > n;
          const current = step === n;
          return (
            <li key={label} aria-current={current ? 'step' : undefined}>
              <span className={cn('block h-1.5 rounded-full transition-colors duration-500', done || current ? 'bg-accent' : 'bg-ink/10')} />
              <span className={cn('mt-2 flex items-center gap-2 text-sm', current ? 'font-semibold text-ink' : 'text-ink-mute')}>
                <span className={cn('flex h-6 w-6 items-center justify-center rounded-full text-xs', done ? 'bg-accent text-white' : current ? 'border-2 border-accent text-accent' : 'border border-ink/20')}>
                  {done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : n}
                </span>
                {label}
              </span>
            </li>
          );
        })}
      </ol>

      <form onSubmit={submit} noValidate className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_410px]">
        <div className="space-y-8">
          {step === 1 && (
            <section className={cn(card, 'animate-in fade-in slide-in-from-right-4')}>
              <h2 className="text-3xl text-ink">Guest details</h2>
              <p className="mt-1 text-sm text-ink-mute">We will send your confirmation to this email.</p>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div data-error={!!errors.firstName}>
                  <Field label="First name" name="firstName" autoComplete="given-name" value={form.firstName} onChange={set('firstName')} error={errors.firstName} />
                </div>
                <div data-error={!!errors.lastName}>
                  <Field label="Last name" name="lastName" autoComplete="family-name" value={form.lastName} onChange={set('lastName')} error={errors.lastName} />
                </div>
                <div data-error={!!errors.email}>
                  <Field label="Email" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={set('email')} error={errors.email} />
                </div>
                <div data-error={!!errors.phone}>
                  <Field label="Phone" name="phone" type="tel" autoComplete="tel" placeholder="+1 555 010 2030" value={form.phone} onChange={set('phone')} error={errors.phone} />
                </div>
              </div>
              <div className="mt-5">
                <label htmlFor="requests" className="mb-1.5 block text-sm font-medium text-ink-soft">
                  Special requests <span className="text-ink-mute">(optional)</span>
                </label>
                <textarea id="requests" rows={3} value={form.requests} onChange={set('requests')} placeholder="Late arrival, quiet room, celebrating something special..." className={textarea} />
              </div>
            </section>
          )}

          {step === 2 && (
            <>
              <section className={cn(card, 'animate-in fade-in slide-in-from-right-4')}>
                <h2 className="text-3xl text-ink">Make it yours</h2>
                <p className="mt-1 text-sm text-ink-mute">Optional extras, added to your total. Skip any you do not need.</p>
                <ul className="mt-6 space-y-3">
                  {ADDONS.map((a) => {
                    const on = addonIds.includes(a.id);
                    const price = a.per === 'stay' ? a.price : a.price * nights * stay.guests;
                    return (
                      <li key={a.id}>
                        <button
                          type="button"
                          aria-pressed={on}
                          onClick={() => setAddonIds((ids) => (on ? ids.filter((x) => x !== a.id) : [...ids, a.id]))}
                          className={cn(
                            'flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition',
                            on ? 'border-accent bg-accent/10' : 'border-ink/15 hover:border-ink/40'
                          )}
                        >
                          <span className={cn('flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition', on ? 'border-accent bg-accent text-white' : 'border-ink/25')}>
                            {on && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                          </span>
                          <span className="flex-1">
                            <span className="block font-medium text-ink">{a.label}</span>
                            <span className="text-sm text-ink-mute">{a.hint}</span>
                          </span>
                          <span className="font-semibold text-ink">{money(price)}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>

              <section className={cn(card, 'animate-in fade-in slide-in-from-right-4')}>
                <h2 className="flex items-center gap-2 text-2xl text-ink">
                  <Tag className="h-5 w-5 text-accent" />
                  Promo code
                </h2>
                <div className="mt-4 flex gap-3">
                  <input
                    value={promoInput}
                    onChange={(e) => {
                      setPromoInput(e.target.value);
                      setPromoError('');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        applyPromo();
                      }
                    }}
                    aria-label="Promo code"
                    placeholder="Try STAYLY10"
                    className="h-12 flex-1 rounded-xl border border-ink/15 bg-surface px-4 text-[15px] uppercase tracking-wider text-ink outline-none focus:border-accent focus:ring-4 focus:ring-accent/15"
                  />
                  <Button variant="dark" size="md" onClick={applyPromo}>
                    Apply
                  </Button>
                </div>
                {promoError && <p className="mt-2 text-sm text-red-500">{promoError}</p>}
                {promo && (
                  <p className="mt-2 flex items-center gap-2 text-sm font-medium text-sage">
                    <Check className="h-4 w-4" />
                    {promo} applied - {Math.round(promoPct * 100)}% off your room
                    <button
                      type="button"
                      onClick={() => {
                        setPromo(null);
                        setPromoInput('');
                      }}
                      className="ml-2 text-xs text-ink-mute underline"
                    >
                      Remove
                    </button>
                  </p>
                )}
              </section>
            </>
          )}

          {step === 3 && (
            <>
              <section className={cn(card, 'animate-in fade-in slide-in-from-right-4')}>
                <h2 className="text-3xl text-ink">Review your stay</h2>
                <dl className="mt-6 grid gap-5 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs uppercase tracking-wider text-ink-mute">Guest</dt>
                    <dd className="mt-1 font-medium text-ink">
                      {form.firstName} {form.lastName}
                    </dd>
                    <dd className="text-ink-soft">{form.email}</dd>
                    <dd className="text-ink-soft">{form.phone}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wider text-ink-mute">Stay</dt>
                    <dd className="mt-1 font-medium text-ink">{room.name}</dd>
                    <dd className="text-ink-soft">
                      {formatLong(stay.checkIn)} to {formatLong(stay.checkOut)}
                    </dd>
                    <dd className="text-ink-soft">
                      {stay.guests} {stay.guests === 1 ? 'guest' : 'guests'}
                    </dd>
                  </div>
                  {addons.length > 0 && (
                    <div className="sm:col-span-2">
                      <dt className="text-xs uppercase tracking-wider text-ink-mute">Extras</dt>
                      <dd className="mt-1 text-ink-soft">{addons.map((a) => a.label).join(', ')}</dd>
                    </div>
                  )}
                  {form.requests && (
                    <div className="sm:col-span-2">
                      <dt className="text-xs uppercase tracking-wider text-ink-mute">Requests</dt>
                      <dd className="mt-1 italic text-ink-soft">"{form.requests}"</dd>
                    </div>
                  )}
                </dl>
                <button type="button" onClick={() => setStep(1)} className="mt-5 text-sm font-semibold text-accent hover:underline">
                  Edit details
                </button>
              </section>

              <section className={cn(card, 'animate-in fade-in slide-in-from-right-4')}>
                <h2 className="text-2xl text-ink">Payment</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Payment option">
                  {(
                    [
                      ['property', 'Pay at the property', 'Nothing to pay today', Lock],
                      ['online', 'Pay online', 'Demo only, no card needed', CreditCard],
                    ] as const
                  ).map(([id, title, sub, Icon]) => (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={pay === id}
                      onClick={() => setPay(id)}
                      className={cn('flex items-center gap-3 rounded-2xl border p-4 text-left transition', pay === id ? 'border-accent bg-accent/10' : 'border-ink/15 hover:border-ink/40')}
                    >
                      <Icon className="h-5 w-5 text-accent" />
                      <span>
                        <span className="block text-sm font-semibold text-ink">{title}</span>
                        <span className="text-xs text-ink-mute">{sub}</span>
                      </span>
                    </button>
                  ))}
                </div>
                <p className="mt-4 rounded-2xl bg-sunken p-4 text-sm text-ink-soft">This is a prototype. No payment is taken and no real booking is made.</p>
                <label className="mt-6 flex cursor-pointer items-start gap-3" data-error={!!errors.terms}>
                  <input
                    type="checkbox"
                    checked={terms}
                    onChange={(e) => {
                      setTerms(e.target.checked);
                      setErrors((er) => ({ ...er, terms: undefined }));
                    }}
                    className="mt-1 h-5 w-5 cursor-pointer accent-[#C9582B]"
                  />
                  <span className="text-sm text-ink-soft">
                    I agree to the booking conditions and understand I can cancel for free up to 48 hours before check-in.
                    {errors.terms && <span className="mt-1 block text-red-500">{errors.terms}</span>}
                  </span>
                </label>
              </section>
            </>
          )}

          <div className="flex items-center justify-between gap-3">
            {step > 1 ? (
              <Button variant="outline" size="lg" onClick={back}>
                <ArrowLeft className="h-5 w-5" />
                Back
              </Button>
            ) : (
              <span />
            )}
            {step < 3 ? (
              <Button size="lg" onClick={next}>
                Continue
                <ArrowRight className="h-5 w-5" />
              </Button>
            ) : (
              <Button type="submit" size="lg" disabled={unavailable || submitting}>
                {submitting ? 'Confirming...' : `Confirm booking - ${money(q.total)}`}
              </Button>
            )}
          </div>
        </div>

        <aside>
          <div className="space-y-6 rounded-[32px] bg-surface p-6 shadow-lift lg:sticky lg:top-24">
            <div className="flex gap-4">
              <Photo src={photo(hotel.images[0], 300)} alt={hotel.name} className="h-24 w-24 shrink-0 rounded-2xl" />
              <div className="min-w-0">
                <Stars count={hotel.stars} />
                <p className="font-display text-xl leading-tight text-ink">{hotel.name}</p>
                <p className="flex items-center gap-1 text-sm text-ink-mute">
                  <MapPin className="h-3.5 w-3.5" />
                  {hotel.city}, {hotel.country}
                </p>
              </div>
            </div>

            <div className="space-y-3 rounded-2xl bg-sunken p-4 text-sm">
              <p className="flex items-center gap-2 text-ink">
                <CalendarDays className="h-4 w-4 text-accent" />
                {formatLong(stay.checkIn)} to {formatLong(stay.checkOut)}
              </p>
              <p className="flex items-center gap-2 text-ink">
                <Users className="h-4 w-4 text-accent" />
                {stay.guests} {stay.guests === 1 ? 'guest' : 'guests'} - {nights} {nights === 1 ? 'night' : 'nights'}
              </p>
              <p className="font-medium text-ink">{room.name}</p>
            </div>

            <PriceBreakdown nights={nights} avg={q.avg} subtotal={q.subtotal} discount={q.discount} promo={promo ?? undefined} addons={addons} taxes={q.taxes} fees={q.fees} total={q.total} />

            {unavailable && (
              <p className="rounded-xl bg-red-500/10 p-3 text-sm text-red-600 dark:text-red-400">
                {left === 0 ? 'This room is sold out for your dates.' : `This room sleeps ${room.sleeps} guests at most.`} Please go back and choose another.
              </p>
            )}
          </div>
        </aside>
      </form>
    </div>
  );
}
