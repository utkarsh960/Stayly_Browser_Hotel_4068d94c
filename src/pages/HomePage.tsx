import { useRef, type ComponentType } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  ChevronLeft,
  ChevronRight,
  Flower2,
  Heart,
  Landmark,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
  Trees,
  Umbrella,
  Users,
} from 'lucide-react';
import type { Vibe } from '@/types';
import { CTA_IMAGE, destinations, getHotel, HERO_IMAGE, hotels, photo, VIBES } from '@/lib/data';
import { quote } from '@/lib/pricing';
import { defaultStay } from '@/lib/dates';
import { stayQuery } from '@/lib/search';
import { useMoney, usePrefs } from '@/context/PrefsContext';
import { useUI } from '@/context/UIContext';
import Photo from '@/components/Photo';
import SearchBar from '@/components/SearchBar';
import HotelCard from '@/components/HotelCard';
import { AnimatedNumber, Marquee, Reveal } from '@/components/Motion';
import { buttonClass } from '@/components/ui';

const container = 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8';

const VIBE_ICON: Record<Vibe, ComponentType<{ className?: string }>> = {
  beach: Umbrella,
  city: Building2,
  wellness: Flower2,
  romantic: Heart,
  culture: Landmark,
  family: Users,
  nature: Trees,
};

const perks = [
  { icon: ShieldCheck, title: 'Free cancellation', text: 'Plans change. Every room can be cancelled free up to 48 hours before check-in.' },
  { icon: BadgeCheck, title: 'Honest photos and reviews', text: 'Every hotel is hand-picked and every review comes from a verified stay.' },
  { icon: Tag, title: 'No surprise fees', text: 'Taxes and our flat service fee are in the total from the first screen to the last.' },
];

const voices = [
  ['The only booking site where the photos matched the room.', 'Amelia R., London'],
  ['Changed our dates in two taps and the price updated instantly.', 'Kenji T., Osaka'],
  ['The concierge picked a villa we would never have found.', 'Priya N., Mumbai'],
  ['Free cancellation saved our trip when flights moved.', 'Daniel P., Austin'],
];

export default function HomePage() {
  const money = useMoney();
  const { recent } = usePrefs();
  const { setConciergeOpen } = useUI();
  const railRef = useRef<HTMLDivElement>(null);
  const stay = { destination: '', ...defaultStay(), guests: 2 };
  const trending = [...hotels].sort((a, b) => b.reviewCount * b.rating - a.reviewCount * a.rating).slice(0, 8);
  const recentHotels = recent.map((id) => getHotel(id)).filter((h): h is NonNullable<typeof h> => Boolean(h)).slice(0, 4);
  const cheapestIn = (name: string) =>
    Math.min(...hotels.filter((h) => h.destination === name).map((h) => quote(h.rooms[0].price, stay.checkIn, stay.checkOut).avg));
  const countIn = (name: string) => hotels.filter((h) => h.destination === name).length;
  const to = (name: string) => `/search?${stayQuery({ ...stay, destination: name })}`;
  const scrollRail = (dir: number) => railRef.current?.scrollBy({ left: dir * 420, behavior: 'smooth' });

  const destTile = (name: string, cls: string, big = false) => {
    const d = destinations.find((x) => x.name === name);
    if (!d) return null;
    return (
      <Link key={d.id} to={to(d.name)} className={`group relative overflow-hidden rounded-[32px] ${cls}`}>
        <Photo src={photo(d.image, big ? 1400 : 800)} alt={d.name} className="h-full w-full" imgClassName="transition-transform duration-[1200ms] ease-out group-hover:scale-110" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-6 text-white">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-white/70">{d.country}</p>
          <h3 className={`mt-1 font-display ${big ? 'text-6xl' : 'text-3xl'}`}>{d.name}</h3>
          <p className="mt-1 text-sm text-white/80">
            {countIn(d.name)} stays - from {money(cheapestIn(d.name))} / night
          </p>
        </div>
        <span className="glass-dark absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full text-white opacity-0 transition duration-300 group-hover:opacity-100">
          <ArrowRight className="h-5 w-5" />
        </span>
      </Link>
    );
  };

  return (
    <div>
      <section className="grain relative isolate flex min-h-[100svh] items-center overflow-hidden">
        <div className="absolute inset-0 -z-30 overflow-hidden">
          <Photo src={photo(HERO_IMAGE, 2000)} alt="Resort pool at golden hour" className="h-full w-full" imgClassName="animate-kenburns" eager />
        </div>
        <div className="absolute inset-0 -z-20 bg-gradient-to-b from-black/60 via-black/25 to-black/75" />
        <div className="pointer-events-none absolute -left-40 top-20 -z-10 h-[520px] w-[520px] animate-aurora rounded-full bg-accent/40 blur-[120px]" />
        <div className="pointer-events-none absolute -right-32 bottom-0 -z-10 h-[420px] w-[420px] animate-aurora rounded-full bg-amber-300/25 blur-[110px] [animation-delay:-9s]" />

        <div className={`${container} w-full pb-24 pt-36`}>
          <p className="glass-dark inline-flex animate-fade-up items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium uppercase tracking-[0.22em] text-white/90">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            Hotels worth the trip
          </p>
          <h1 className="mt-6 max-w-5xl animate-fade-up font-display text-[2.9rem] font-medium leading-[0.98] text-white [animation-delay:80ms] sm:text-7xl lg:text-[8.2rem]">
            Stay somewhere you will <span className="italic text-accent">talk about</span> for years.
          </h1>
          <p className="mt-7 max-w-xl animate-fade-up text-lg text-white/85 [animation-delay:160ms]">
            Hand-picked hotels from Bali to Kyoto. Prices that move with your dates, and free cancellation on every room.
          </p>
          <div className="mt-10 max-w-5xl animate-fade-up [animation-delay:240ms]">
            <SearchBar />
          </div>
          <ul className="mt-6 flex animate-fade-up flex-wrap gap-2 [animation-delay:320ms]">
            {VIBES.map((v) => {
              const Icon = VIBE_ICON[v.id];
              return (
                <li key={v.id}>
                  <Link to={`/search?vibe=${v.id}`} className="glass-dark inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-white transition hover:bg-white/25">
                    <Icon className="h-4 w-4" />
                    {v.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="glass-dark absolute bottom-10 right-10 hidden animate-float items-center gap-4 rounded-3xl p-4 pr-6 text-white xl:flex">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent">
            <Star className="h-6 w-6 fill-current" />
          </span>
          <span>
            <span className="block font-display text-2xl leading-none">4.9 / 5</span>
            <span className="text-xs text-white/70">from 3,000+ verified stays</span>
          </span>
        </div>
      </section>

      <div className="overflow-hidden border-y border-ink/10 bg-canvas py-6">
        <Marquee>
          {destinations.map((d) => (
            <span key={d.id} className="stroke-text whitespace-nowrap font-display text-6xl italic sm:text-7xl">
              {d.name} <span className="not-italic text-accent">*</span>
            </span>
          ))}
        </Marquee>
      </div>

      <section className={`${container} py-24`}>
        <Reveal>
          <p className="text-sm font-semibold uppercase tracking-widest text-accent">Where next</p>
          <h2 className="mt-2 max-w-2xl text-4xl text-ink sm:text-6xl">Five places we would go tomorrow</h2>
        </Reveal>

        <Reveal className="mt-12 grid auto-rows-[240px] gap-4 md:grid-cols-4">
          {destTile('Bali', 'md:col-span-2 md:row-span-2', true)}
          {destTile('Paris', '')}
          {destTile('Venice', '')}
          <button
            type="button"
            onClick={() => setConciergeOpen(true)}
            className="group relative overflow-hidden rounded-[32px] bg-gradient-to-br from-accent to-amber-600 p-7 text-left text-white md:col-span-2"
          >
            <Sparkles className="h-8 w-8 transition group-hover:rotate-12" />
            <h3 className="mt-4 max-w-xs font-display text-3xl leading-tight">Describe the trip. We will pick the stay.</h3>
            <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-2 text-sm font-medium backdrop-blur">
              Ask Stayly <ArrowRight className="h-4 w-4" />
            </span>
            <span className="absolute -bottom-10 -right-10 h-48 w-48 rounded-full bg-white/10 transition group-hover:scale-125" />
          </button>
          {destTile('Kyoto', '')}
          {destTile('Maldives', '')}
          <div className="flex flex-col justify-between rounded-[32px] bg-ink p-7 text-canvas md:col-span-2">
            <p className="text-sm uppercase tracking-widest opacity-60">The Stayly standard</p>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="font-display text-5xl">
                  <AnimatedNumber value={hotels.length} />
                </p>
                <p className="mt-1 text-xs opacity-70">hand-picked stays</p>
              </div>
              <div>
                <p className="font-display text-5xl">
                  <AnimatedNumber value={9.1} decimals={1} />
                </p>
                <p className="mt-1 text-xs opacity-70">average guest score</p>
              </div>
              <div>
                <p className="font-display text-5xl">
                  <AnimatedNumber value={100} suffix="%" />
                </p>
                <p className="mt-1 text-xs opacity-70">free cancellation</p>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="bg-sunken py-24">
        <div className={container}>
          <Reveal>
            <p className="text-sm font-semibold uppercase tracking-widest text-accent">Travel your way</p>
            <h2 className="mt-2 text-4xl text-ink sm:text-6xl">What kind of trip is it?</h2>
          </Reveal>
          <Reveal className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-7">
            {VIBES.map((v) => {
              const Icon = VIBE_ICON[v.id];
              return (
                <Link
                  key={v.id}
                  to={`/search?vibe=${v.id}`}
                  className="group flex flex-col gap-6 rounded-[28px] bg-surface p-5 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent-dark transition group-hover:bg-accent group-hover:text-white">
                    <Icon className="h-6 w-6" />
                  </span>
                  <span>
                    <span className="block font-display text-xl text-ink">{v.label}</span>
                    <span className="mt-1 block text-xs leading-snug text-ink-mute">{v.blurb}</span>
                  </span>
                </Link>
              );
            })}
          </Reveal>
        </div>
      </section>

      <section className="py-24">
        <div className={`${container} flex items-end justify-between gap-4`}>
          <Reveal>
            <p className="text-sm font-semibold uppercase tracking-widest text-accent">Trending now</p>
            <h2 className="mt-2 text-4xl text-ink sm:text-6xl">Most booked this month</h2>
          </Reveal>
          <div className="hidden gap-2 sm:flex">
            <button type="button" onClick={() => scrollRail(-1)} aria-label="Scroll left" className="flex h-12 w-12 items-center justify-center rounded-full border border-ink/15 text-ink transition hover:bg-ink hover:text-canvas">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => scrollRail(1)} aria-label="Scroll right" className="flex h-12 w-12 items-center justify-center rounded-full border border-ink/15 text-ink transition hover:bg-ink hover:text-canvas">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div ref={railRef} className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-6 sm:px-6 lg:px-[max(2rem,calc((100vw-80rem)/2+2rem))]">
          {trending.map((h) => (
            <div key={h.id} className="w-[300px] shrink-0 snap-start sm:w-[360px]">
              <HotelCard hotel={h} stay={stay} nights={3} layout="grid" />
            </div>
          ))}
        </div>
      </section>

      {recentHotels.length > 0 && (
        <section className={`${container} pb-24`}>
          <Reveal>
            <p className="text-sm font-semibold uppercase tracking-widest text-accent">Pick up where you left off</p>
            <h2 className="mt-2 text-4xl text-ink">Recently viewed</h2>
          </Reveal>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {recentHotels.map((h) => (
              <HotelCard key={h.id} hotel={h} stay={stay} nights={3} layout="grid" showCompare={false} />
            ))}
          </div>
        </section>
      )}

      <section className={`${container} pb-24`}>
        <div className="grid gap-5 md:grid-cols-3">
          {perks.map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 90} className="rounded-[32px] bg-surface p-8 shadow-card">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-soft text-accent-dark">
                <Icon className="h-7 w-7" />
              </span>
              <h3 className="mt-6 text-2xl text-ink">{title}</h3>
              <p className="mt-2 leading-relaxed text-ink-soft">{text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <div className="overflow-hidden py-4">
        <Marquee>
          {voices.map(([quoteText, who]) => (
            <figure key={who} className="w-[420px] shrink-0 rounded-[28px] border border-ink/10 bg-surface p-6">
              <blockquote className="font-display text-xl leading-snug text-ink">"{quoteText}"</blockquote>
              <figcaption className="mt-4 text-sm text-ink-mute">{who}</figcaption>
            </figure>
          ))}
        </Marquee>
      </div>

      <section className={`${container} pt-24`}>
        <div className="grain relative isolate overflow-hidden rounded-[44px] px-8 py-24 text-center sm:px-16">
          <Photo src={photo(CTA_IMAGE, 1800)} alt="" className="absolute inset-0 -z-20 h-full w-full" />
          <div className="absolute inset-0 -z-10 bg-black/55" />
          <h2 className="mx-auto max-w-3xl text-5xl text-white sm:text-7xl">Plan something unhurried.</h2>
          <p className="mx-auto mt-5 max-w-lg text-white/80">Pick your dates and see every room with its real price for your stay.</p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link to="/search" className={buttonClass({ size: 'lg' })}>
              Explore stays <ArrowRight className="h-5 w-5" />
            </Link>
            <button type="button" onClick={() => setConciergeOpen(true)} className={buttonClass({ size: 'lg', variant: 'glass' })}>
              <Sparkles className="h-5 w-5" />
              Ask the concierge
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
