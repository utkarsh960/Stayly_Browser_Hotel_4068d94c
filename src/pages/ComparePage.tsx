import { Link, useSearchParams } from 'react-router-dom';
import { Check, Minus, X } from 'lucide-react';
import { getHotel, photo } from '@/lib/data';
import { defaultStay, formatShort } from '@/lib/dates';
import { quote } from '@/lib/pricing';
import { stayQuery } from '@/lib/search';
import { useMoney, usePrefs } from '@/context/PrefsContext';
import { AMENITY_META } from '@/components/AmenityIcon';
import Photo from '@/components/Photo';
import { ScoreBadge, Stars } from '@/components/StarRating';
import { buttonClass } from '@/components/ui';
import type { Amenity } from '@/types';

export default function ComparePage() {
  const money = useMoney();
  const { toggleCompare } = usePrefs();
  const [params] = useSearchParams();
  const ids = (params.get('ids') ?? '').split(',').filter(Boolean);
  const list = ids.map((id) => getHotel(id)).filter((h): h is NonNullable<typeof h> => Boolean(h)).slice(0, 3);
  const stay = { destination: '', ...defaultStay(), guests: 2 };

  if (list.length < 2) {
    return (
      <div className="mx-auto max-w-xl px-4 py-32 text-center">
        <h1 className="text-4xl text-ink">Pick two or three stays to compare</h1>
        <p className="mt-3 text-ink-soft">Use the Compare button on any stay card, then come back here.</p>
        <Link to="/search" className={buttonClass({ className: 'mt-8' })}>
          Browse stays
        </Link>
      </div>
    );
  }

  const quotes = list.map((h) => quote(h.rooms[0].price, stay.checkIn, stay.checkOut));
  const bestPrice = Math.min(...quotes.map((q) => q.avg));
  const bestRating = Math.max(...list.map((h) => h.rating));
  const allAmenities = Array.from(new Set(list.flatMap((h) => h.amenities))) as Amenity[];
  const cols = { gridTemplateColumns: `minmax(130px,170px) repeat(${list.length}, minmax(190px,1fr))` };
  const labelCls = 'flex items-center text-sm font-medium text-ink-mute';
  const cell = 'flex items-center border-t border-ink/10 py-4';

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-5xl text-ink sm:text-6xl">Compare stays</h1>
      <p className="mt-3 text-ink-soft">
        Prices shown for 3 nights, {formatShort(stay.checkIn)} to {formatShort(stay.checkOut)}.
      </p>

      <div className="mt-10 overflow-x-auto rounded-[32px] bg-surface p-6 shadow-card">
        <div className="grid min-w-[640px] gap-x-6" style={cols}>
          <span />
          {list.map((h) => (
            <div key={h.id} className="relative pb-4">
              <button
                type="button"
                onClick={() => toggleCompare(h.id)}
                aria-label={`Remove ${h.name}`}
                className="glass absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full"
              >
                <X className="h-4 w-4" />
              </button>
              <Photo src={photo(h.images[0], 600)} alt={h.name} className="aspect-[4/3] rounded-2xl" />
              <Stars count={h.stars} className="mt-3" />
              <p className="font-display text-xl leading-tight text-ink">{h.name}</p>
              <p className="text-sm text-ink-mute">
                {h.city}, {h.country}
              </p>
            </div>
          ))}

          <span className={`${labelCls} ${cell}`}>Nightly price</span>
          {quotes.map((q, i) => (
            <div key={list[i].id} className={cell}>
              <span className="font-display text-2xl text-ink">{money(q.avg)}</span>
              {q.avg === bestPrice && <span className="ml-2 rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">Lowest</span>}
            </div>
          ))}

          <span className={`${labelCls} ${cell}`}>Guest score</span>
          {list.map((h) => (
            <div key={h.id} className={cell}>
              <ScoreBadge rating={h.rating} reviewCount={h.reviewCount} />
              {h.rating === bestRating && <span className="ml-2 rounded-full bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent-dark">Best</span>}
            </div>
          ))}

          <span className={`${labelCls} ${cell}`}>Good for</span>
          {list.map((h) => (
            <div key={h.id} className={`${cell} flex-wrap gap-1.5`}>
              {h.vibes.map((v) => (
                <span key={v} className="rounded-full bg-sunken px-2.5 py-1 text-xs font-medium capitalize text-ink-soft">
                  {v}
                </span>
              ))}
            </div>
          ))}

          <span className={`${labelCls} ${cell}`}>Rooms from</span>
          {list.map((h) => (
            <div key={h.id} className={`${cell} text-sm text-ink-soft`}>
              {h.rooms.length} types, sleeps up to {Math.max(...h.rooms.map((r) => r.sleeps))}
            </div>
          ))}

          {allAmenities.map((a) => {
            const Icon = AMENITY_META[a].icon;
            return (
              <div key={a} className="contents">
                <span className={`${labelCls} ${cell} gap-2`}>
                  <Icon className="h-4 w-4" />
                  {AMENITY_META[a].label}
                </span>
                {list.map((h) => (
                  <div key={h.id} className={cell}>
                    {h.amenities.includes(a) ? <Check className="h-5 w-5 text-sage" /> : <Minus className="h-5 w-5 text-ink-mute/40" />}
                  </div>
                ))}
              </div>
            );
          })}

          <span className={cell} />
          {list.map((h) => (
            <div key={h.id} className={cell}>
              <Link to={`/hotels/${h.id}?${stayQuery(stay)}`} className={buttonClass({ size: 'sm' })}>
                View stay
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
