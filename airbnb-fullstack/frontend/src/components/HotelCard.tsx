import { Link } from 'react-router-dom';
import { Check, GitCompareArrows, Heart, MapPin, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import type { Hotel } from '@/types';
import { cn } from '@/lib/utils';
import { photo } from '@/lib/data';
import { quote } from '@/lib/pricing';
import { stayQuery, type Stay } from '@/lib/search';
import { useMoney, usePrefs } from '@/context/PrefsContext';
import Photo from '@/components/Photo';
import { ScoreBadge, Stars } from '@/components/StarRating';
import { AMENITY_META } from '@/components/AmenityIcon';
import { buttonClass } from '@/components/ui';

interface HotelCardProps {
  hotel: Hotel;
  stay: Stay;
  nights: number;
  layout?: 'row' | 'grid';
  active?: boolean;
  onHover?: (id: string | null) => void;
  showCompare?: boolean;
}

export function SaveButton({ id, className }: { id: string; className?: string }) {
  const { saved, toggleSaved } = usePrefs();
  const on = saved.includes(id);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? 'Remove from saved' : 'Save this stay'}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleSaved(id);
        toast(on ? 'Removed from saved' : 'Saved for later');
      }}
      className={cn('glass flex h-10 w-10 items-center justify-center rounded-full transition hover:scale-110 active:scale-95', className)}
    >
      <Heart className={cn('h-5 w-5 transition', on ? 'fill-accent text-accent' : 'text-ink')} />
    </button>
  );
}

export default function HotelCard({ hotel, stay, nights, layout = 'row', active, onHover, showCompare = true }: HotelCardProps) {
  const money = useMoney();
  const { compare, toggleCompare } = usePrefs();
  const q = quote(hotel.rooms[0].price, stay.checkIn, stay.checkOut);
  const to = `/hotels/${hotel.id}?${stayQuery(stay)}`;
  const shown = hotel.amenities.slice(0, 4);
  const extra = hotel.amenities.length - shown.length;
  const comparing = compare.includes(hotel.id);

  const onCompare = () => {
    const ok = toggleCompare(hotel.id);
    if (!ok) toast.error('You can compare up to 3 stays', { description: 'Remove one to add another.' });
  };

  const image = (
    <div className="relative h-full overflow-hidden">
      <Link to={to} className="block h-full" tabIndex={-1} aria-hidden>
        <Photo
          src={photo(hotel.images[0], layout === 'row' ? 900 : 800)}
          alt={hotel.name}
          className={cn('h-full w-full', layout === 'grid' ? 'aspect-[4/3]' : 'aspect-[16/10] md:aspect-auto md:min-h-[270px]')}
          imgClassName="transition-transform duration-700 group-hover:scale-105"
        />
      </Link>
      {hotel.badge && (
        <span className="glass absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-semibold text-ink">{hotel.badge}</span>
      )}
      <SaveButton id={hotel.id} className="absolute right-4 top-4" />
      {showCompare && (
        <button
          type="button"
          onClick={onCompare}
          aria-pressed={comparing}
          className={cn(
            'absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition',
            comparing ? 'bg-accent text-white shadow-glow' : 'glass text-ink hover:bg-surface'
          )}
        >
          {comparing ? <Check className="h-3.5 w-3.5" /> : <GitCompareArrows className="h-3.5 w-3.5" />}
          {comparing ? 'Comparing' : 'Compare'}
        </button>
      )}
    </div>
  );

  if (layout === 'grid') {
    return (
      <article
        onMouseEnter={() => onHover?.(hotel.id)}
        onMouseLeave={() => onHover?.(null)}
        className={cn(
          'group overflow-hidden rounded-[28px] bg-surface shadow-card transition duration-500 hover:-translate-y-1.5 hover:shadow-lift',
          active && 'ring-2 ring-accent'
        )}
      >
        {image}
        <div className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <Stars count={hotel.stars} />
              <h3 className="mt-1.5 truncate font-display text-xl leading-tight text-ink">
                <Link to={to} className="hover:text-accent">
                  {hotel.name}
                </Link>
              </h3>
              <p className="mt-1 flex items-center gap-1 truncate text-sm text-ink-mute">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                {hotel.city}, {hotel.country}
              </p>
            </div>
            <span className="flex h-9 min-w-9 items-center justify-center rounded-lg rounded-bl-none bg-ink px-2 text-sm font-semibold text-canvas">
              {hotel.rating.toFixed(1)}
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between border-t border-ink/10 pt-4">
            <p className="text-xs text-ink-mute">{nights} nights from</p>
            <p>
              <span className="font-display text-2xl text-ink">{money(q.avg)}</span>
              <span className="text-sm text-ink-mute"> / night</span>
            </p>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      onMouseEnter={() => onHover?.(hotel.id)}
      onMouseLeave={() => onHover?.(null)}
      className={cn(
        'group grid overflow-hidden rounded-[28px] bg-surface shadow-card transition duration-500 hover:shadow-lift md:grid-cols-[320px_1fr]',
        active && 'ring-2 ring-accent'
      )}
    >
      {image}
      <div className="grid gap-4 p-5 md:p-6 lg:grid-cols-[1fr_auto]">
        <div className="flex flex-col">
          <Stars count={hotel.stars} />
          <h3 className="mt-1.5 font-display text-2xl leading-tight text-ink">
            <Link to={to} className="hover:text-accent">
              {hotel.name}
            </Link>
          </h3>
          <p className="mt-1 flex items-center gap-1 text-sm text-ink-mute">
            <MapPin className="h-3.5 w-3.5" />
            {hotel.city}, {hotel.country}
          </p>
          <p className="mt-3 text-sm text-ink-soft">{hotel.tagline}</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {shown.map((a) => {
              const Icon = AMENITY_META[a].icon;
              return (
                <li key={a} className="inline-flex items-center gap-1.5 rounded-full bg-sunken px-3 py-1.5 text-xs font-medium text-ink-soft">
                  <Icon className="h-3.5 w-3.5 text-accent" />
                  {AMENITY_META[a].label}
                </li>
              );
            })}
            {extra > 0 && <li className="px-1 py-1.5 text-xs font-medium text-ink-mute">+{extra} more</li>}
          </ul>
        </div>

        <div className="flex flex-row items-end justify-between gap-4 border-t border-ink/10 pt-4 lg:min-w-[200px] lg:flex-col lg:items-end lg:justify-between lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
          <ScoreBadge rating={hotel.rating} reviewCount={hotel.reviewCount} className="lg:flex-row-reverse lg:text-right" />
          <div className="text-right">
            <p className="flex items-center justify-end gap-1 text-xs font-medium text-sage">
              <ShieldCheck className="h-3.5 w-3.5" />
              Free cancellation
            </p>
            <p className="mt-1">
              <span className="font-display text-3xl text-ink">{money(q.avg)}</span>
              <span className="text-sm text-ink-mute"> / night</span>
            </p>
            <p className="text-xs text-ink-mute">
              {money(q.total)} total - {nights} {nights === 1 ? 'night' : 'nights'}, incl. taxes
            </p>
            <Link to={to} className={buttonClass({ variant: 'dark', size: 'sm', className: 'mt-3' })}>
              View stay
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
