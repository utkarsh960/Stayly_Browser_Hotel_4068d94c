import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronLeft, Clock, MapPin, PawPrint, Share2, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { toast } from 'sonner';
import { getHotel, hotels } from '@/lib/data';
import { fetchListingHotel } from '@/lib/listings';
import type { Hotel } from '@/types';
import { quote, roomsLeft } from '@/lib/pricing';
import { stayQuery, useStay } from '@/lib/search';
import { useMoney, usePrefs } from '@/context/PrefsContext';
import Gallery from '@/components/Gallery';
import DateRangePicker from '@/components/DateRangePicker';
import GuestPicker from '@/components/GuestPicker';
import RoomCard from '@/components/RoomCard';
import ReviewList from '@/components/ReviewList';
import LocationCard from '@/components/LocationCard';
import SectionNav from '@/components/SectionNav';
import HotelCard, { SaveButton } from '@/components/HotelCard';
import { Reveal } from '@/components/Motion';
import { AMENITY_META } from '@/components/AmenityIcon';
import { ScoreBadge, Stars } from '@/components/StarRating';
import { Accordion, Badge, Button, buttonClass } from '@/components/ui';

const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'rooms', label: 'Rooms' },
  { id: 'amenities', label: 'Amenities' },
  { id: 'location', label: 'Location' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'faq', label: 'FAQ' },
];

export default function HotelDetailPage() {
  const { hotelId } = useParams();
  const money = useMoney();
  const { pushRecent } = usePrefs();
  const { stay, nights, update } = useStay();

  // Start with mock data immediately so the page renders without a flash,
  // then replace with live data once the API responds.
  const [hotel, setHotel] = useState<Hotel | undefined>(() => getHotel(hotelId));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!hotelId) { setLoading(false); return; }
    setLoading(true);
    fetchListingHotel(hotelId)
      .then((live) => setHotel(live))
      .catch(() => setHotel(getHotel(hotelId)))   // fall back to mock data
      .finally(() => setLoading(false));
  }, [hotelId]);

  useEffect(() => {
    if (hotel) pushRecent(hotel.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hotel?.id]);

  const faq = useMemo(() => {
    if (!hotel) return [];
    const has = (a: (typeof hotel.amenities)[number]) => hotel.amenities.includes(a);
    return [
      { q: 'What time are check-in and check-out?', a: 'Check-in is from 3 pm and check-out is by 11 am. You can add a late check-out until 4 pm during checkout, subject to availability.' },
      { q: 'Can I cancel my booking?', a: 'Yes. Every room can be cancelled free of charge until 48 hours before check-in. After that, the first night is kept and the rest is refunded.' },
      { q: 'Is breakfast included?', a: has('breakfast') ? 'Breakfast is served daily and is included with the Deluxe rooms and suites. You can add it to any room at checkout.' : 'There is no breakfast service on site, but you can add a daily breakfast voucher for nearby cafes at checkout.' },
      { q: 'Can the hotel arrange airport transfers?', a: has('airport') ? 'Yes. A private transfer can be added at checkout and the driver will meet you at arrivals.' : 'There is no hotel shuttle, but a private transfer can be added at checkout and we will arrange it for you.' },
      { q: 'Are pets welcome?', a: has('pets') ? 'Small pets are welcome for a small cleaning fee paid at the property.' : 'Unfortunately pets cannot be accommodated at this property.' },
    ];
  }, [hotel]);

  // ── Loading skeleton ──────────────────────────────────────────────────────
  if (loading && !hotel) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-32 text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-accent border-t-transparent" />
        <p className="mt-4 text-ink-soft">Loading property…</p>
      </div>
    );
  }

  // ── Not found ─────────────────────────────────────────────────────────────
  if (!hotel) {
    return (
      <div className="mx-auto max-w-xl px-4 py-32 text-center">
        <h1 className="text-4xl text-ink">We could not find that hotel</h1>
        <p className="mt-3 text-ink-soft">It may have been removed. Browse our other stays instead.</p>
        <Link to="/search" className={buttonClass({ className: 'mt-8' })}>
          See all stays
        </Link>
      </div>
    );
  }

  const cheapest = quote(hotel.rooms[0].price, stay.checkIn, stay.checkOut);
  const backHref = `/search?${stayQuery({ ...stay, destination: hotel.destination })}`;

  // Similar hotels: use mock list first; if live, filter to same country/city.
  const similar = hotels
    .filter((h) => h.id !== hotel.id)
    .map((h) => ({
      h,
      score:
        (h.destination === hotel.destination ? 3 : 0) +
        h.vibes.filter((v) => hotel.vibes.includes(v)).length,
    }))
    .sort((a, b) => b.score - a.score || b.h.rating - a.h.rating)
    .slice(0, 3)
    .map((x) => x.h);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: hotel.name, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast.success('Link copied');
    } catch {
      toast('Copy the link from your address bar');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to={backHref}
        className="inline-flex items-center gap-1 text-sm font-medium text-ink-soft hover:text-accent"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to {hotel.destination}
      </Link>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-3">
            <Stars count={hotel.stars} />
            {hotel.badge && <Badge tone="accent">{hotel.badge}</Badge>}
          </div>
          <h1 className="mt-2 text-5xl text-ink sm:text-7xl">{hotel.name}</h1>
          <p className="mt-3 flex items-center gap-1.5 text-ink-soft">
            <MapPin className="h-4 w-4 text-accent" />
            {hotel.city}, {hotel.country}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <ScoreBadge rating={hotel.rating} reviewCount={hotel.reviewCount} />
          <SaveButton id={hotel.id} className="border-ink/15" />
          <button
            type="button"
            onClick={share}
            aria-label="Share"
            className="glass flex h-10 w-10 items-center justify-center rounded-full transition hover:scale-110"
          >
            <Share2 className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="mt-8">
        <Gallery images={hotel.images} name={hotel.name} />
      </div>

      <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-20">
          <SectionNav sections={SECTIONS} />

          <section id="overview" className="-mt-12 scroll-mt-32 pt-12">
            <Reveal>
              <h2 className="text-4xl text-ink sm:text-5xl">{hotel.tagline}</h2>
              <p className="mt-5 max-w-3xl text-lg leading-relaxed text-ink-soft">{hotel.description}</p>
              {hotel.highlights.length > 0 && (
                <ul className="mt-8 grid gap-3 sm:grid-cols-3">
                  {hotel.highlights.map((h) => (
                    <li key={h} className="flex flex-col gap-3 rounded-[24px] bg-sunken p-5">
                      <Sparkles className="h-5 w-5 text-accent" />
                      <span className="text-sm font-medium leading-snug text-ink">{h}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-8 grid gap-3 text-sm sm:grid-cols-3">
                {[
                  { icon: Clock, t: 'Check-in 3 pm', s: 'Check-out 11 am' },
                  { icon: Users, t: 'Families welcome', s: 'Cots on request' },
                  {
                    icon: PawPrint,
                    t: hotel.amenities.includes('pets') ? 'Pets welcome' : 'No pets',
                    s: 'House rules apply',
                  },
                ].map(({ icon: Icon, t, s }) => (
                  <div
                    key={t}
                    className="flex items-center gap-3 rounded-2xl border border-ink/10 px-4 py-3.5"
                  >
                    <Icon className="h-5 w-5 text-ink-mute" />
                    <span>
                      <span className="block font-medium text-ink">{t}</span>
                      <span className="text-xs text-ink-mute">{s}</span>
                    </span>
                  </div>
                ))}
              </div>
            </Reveal>
          </section>

          <section id="rooms" className="scroll-mt-32">
            <h2 className="text-4xl text-ink sm:text-5xl">Choose your room</h2>
            <p className="mt-2 text-ink-soft">
              {nights} {nights === 1 ? 'night' : 'nights'} &mdash; {stay.guests}{' '}
              {stay.guests === 1 ? 'guest' : 'guests'}. Prices follow your dates.
            </p>
            <div className="mt-8 space-y-5">
              {hotel.rooms.map((room, i) => (
                <Reveal key={room.id}>
                  <RoomCard
                    room={room}
                    left={roomsLeft(room, stay.checkIn, i)}
                    checkIn={stay.checkIn}
                    checkOut={stay.checkOut}
                    guests={stay.guests}
                    checkoutHref={`/checkout?${stayQuery(stay, { hotel: hotel.id, room: room.id })}`}
                  />
                </Reveal>
              ))}
            </div>
          </section>

          {hotel.amenities.length > 0 && (
            <section id="amenities" className="scroll-mt-32">
              <h2 className="text-4xl text-ink sm:text-5xl">What this place offers</h2>
              <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {hotel.amenities.map((a) => {
                  const Icon = AMENITY_META[a].icon;
                  return (
                    <li
                      key={a}
                      className="flex items-center gap-3 rounded-2xl bg-surface px-4 py-3.5 shadow-card"
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent-dark">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="text-sm font-medium text-ink">{AMENITY_META[a].label}</span>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <section id="location" className="scroll-mt-32">
            <h2 className="mb-8 text-4xl text-ink sm:text-5xl">Around the hotel</h2>
            <LocationCard hotel={hotel} />
          </section>

          <section id="reviews" className="scroll-mt-32">
            <h2 className="mb-8 text-4xl text-ink sm:text-5xl">Guest reviews</h2>
            <ReviewList hotel={hotel} />
          </section>

          <section id="faq" className="scroll-mt-32">
            <h2 className="mb-8 text-4xl text-ink sm:text-5xl">Good to know</h2>
            <Accordion items={faq} />
          </section>
        </div>

        <aside>
          <div className="space-y-5 rounded-[32px] bg-surface p-6 shadow-lift lg:sticky lg:top-24">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-sm text-ink-mute">From</p>
                <p>
                  <span className="font-display text-5xl text-ink">{money(cheapest.avg)}</span>
                  <span className="text-ink-mute"> / night</span>
                </p>
              </div>
              <Badge tone="green">Free cancellation</Badge>
            </div>

            <div className="rounded-2xl border border-ink/15">
              <DateRangePicker
                checkIn={stay.checkIn}
                checkOut={stay.checkOut}
                onChange={(a, b) => update({ checkIn: a, checkOut: b })}
                priceBase={hotel.rooms[0].price}
                align="right"
              />
              <div className="border-t border-ink/10">
                <GuestPicker
                  value={stay.guests}
                  onChange={(g) => update({ guests: g })}
                  align="right"
                />
              </div>
            </div>

            <Button
              size="lg"
              className="w-full"
              onClick={() =>
                document.getElementById('rooms')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
            >
              See rooms and prices
            </Button>

            <dl className="space-y-2 border-t border-ink/10 pt-4 text-sm">
              <div className="flex justify-between text-ink-soft">
                <dt>
                  {money(cheapest.avg)} &times; {cheapest.nights}{' '}
                  {cheapest.nights === 1 ? 'night' : 'nights'}
                </dt>
                <dd>{money(cheapest.subtotal)}</dd>
              </div>
              <div className="flex justify-between text-ink-soft">
                <dt>Taxes and fees</dt>
                <dd>{money(cheapest.taxes + cheapest.fees)}</dd>
              </div>
              <div className="flex justify-between font-semibold text-ink">
                <dt>Total from</dt>
                <dd>{money(cheapest.total)}</dd>
              </div>
            </dl>
            <p className="flex items-center gap-2 text-xs font-medium text-sage">
              <ShieldCheck className="h-4 w-4" />
              You will not be charged today
            </p>
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-24">
          <h2 className="text-4xl text-ink sm:text-5xl">You might also like</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {similar.map((h) => (
              <HotelCard key={h.id} hotel={h} stay={stay} nights={nights} layout="grid" showCompare={false} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
