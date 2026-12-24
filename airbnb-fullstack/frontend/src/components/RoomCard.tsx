import { Link } from 'react-router-dom';
import { BedDouble, Check, Ruler, ShieldCheck, Users } from 'lucide-react';
import type { Room } from '@/types';
import { photo } from '@/lib/data';
import { quote } from '@/lib/pricing';
import { useMoney } from '@/context/PrefsContext';
import Photo from '@/components/Photo';
import { Badge, buttonClass } from '@/components/ui';

interface RoomCardProps {
  room: Room;
  left: number;
  checkIn: string;
  checkOut: string;
  guests: number;
  checkoutHref: string;
}

export default function RoomCard({ room, left, checkIn, checkOut, guests, checkoutHref }: RoomCardProps) {
  const money = useMoney();
  const q = quote(room.price, checkIn, checkOut);
  const soldOut = left === 0;
  const tooSmall = guests > room.sleeps;
  const blocked = soldOut || tooSmall;

  return (
    <article className="grid overflow-hidden rounded-[28px] border border-ink/10 bg-surface transition duration-300 hover:shadow-card md:grid-cols-[260px_1fr]">
      <Photo src={photo(room.image, 700)} alt={room.name} className="aspect-[16/10] md:aspect-auto md:h-full" />
      <div className="grid gap-5 p-5 lg:grid-cols-[1fr_auto]">
        <div>
          <h3 className="font-display text-xl text-ink">{room.name}</h3>
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-soft">
            <span className="inline-flex items-center gap-1.5">
              <BedDouble className="h-4 w-4 text-ink-mute" />
              {room.beds}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Ruler className="h-4 w-4 text-ink-mute" />
              {room.size} m2
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4 text-ink-mute" />
              Sleeps {room.sleeps}
            </span>
          </div>
          <ul className="mt-4 grid gap-1.5 sm:grid-cols-2">
            {room.perks.map((p) => (
              <li key={p} className="flex items-center gap-2 text-sm text-ink-soft">
                <Check className="h-4 w-4 shrink-0 text-sage" />
                {p}
              </li>
            ))}
          </ul>
          <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-sage">
            <ShieldCheck className="h-4 w-4" />
            Free cancellation up to 48 hours before check-in
          </p>
        </div>

        <div className="flex flex-col items-start justify-between gap-3 border-t border-ink/10 pt-4 lg:min-w-[200px] lg:items-end lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
          <div className="lg:text-right">
            {soldOut ? (
              <Badge tone="red">Sold out for your dates</Badge>
            ) : left <= 3 ? (
              <Badge tone="accent">Only {left} left</Badge>
            ) : (
              <Badge tone="green">Available</Badge>
            )}
            <p className="mt-2">
              <span className="font-display text-3xl text-ink">{money(q.avg)}</span>
              <span className="text-sm text-ink-mute"> / night</span>
            </p>
            <p className="text-xs text-ink-mute">
              {money(q.total)} total for {q.nights} {q.nights === 1 ? 'night' : 'nights'}
            </p>
          </div>
          {blocked ? (
            <span className={buttonClass({ variant: 'outline', size: 'md', className: 'pointer-events-none opacity-60' })}>
              {soldOut ? 'Unavailable' : `Sleeps ${room.sleeps} max`}
            </span>
          ) : (
            <Link to={checkoutHref} className={buttonClass({ size: 'md' })}>
              Reserve
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
