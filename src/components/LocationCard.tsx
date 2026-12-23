import { Landmark, MapPin, Mountain, Plane, UtensilsCrossed } from 'lucide-react';
import type { Hotel, Poi } from '@/types';
import { hashOf } from '@/lib/pricing';
import { MapBackdrop } from '@/components/MapView';

const KIND_ICON: Record<Poi['kind'], typeof Landmark> = {
  sight: Landmark,
  food: UtensilsCrossed,
  transit: Plane,
  nature: Mountain,
};

// An illustrative neighbourhood map: the hotel in the middle and nearby places around it.
export default function LocationCard({ hotel }: { hotel: Hotel }) {
  const near = hotel.pois.filter((p) => p.km < 12);
  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
      <div className="relative min-h-[320px] overflow-hidden rounded-[28px] border border-ink/10 shadow-card">
        <MapBackdrop />
        {near.map((p, i) => {
          const angle = ((hashOf(hotel.id + p.name) % 360) * Math.PI) / 180 + i;
          const r = 14 + Math.min(26, p.km * 9);
          const Icon = KIND_ICON[p.kind];
          return (
            <span
              key={p.name}
              className="glass absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-full py-1 pl-1.5 pr-2.5 text-[11px] font-medium text-ink"
              style={{ left: `${50 + Math.cos(angle) * r * 1.5}%`, top: `${50 + Math.sin(angle) * r}%` }}
            >
              <Icon className="h-3.5 w-3.5 text-accent" />
              {p.name}
            </span>
          );
        })}
        <span className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
          <span className="absolute inset-0 animate-ping rounded-full bg-accent/40" />
          <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-accent text-white shadow-glow">
            <MapPin className="h-5 w-5" />
          </span>
        </span>
        <p className="glass absolute bottom-3 left-3 rounded-full px-3 py-1 text-[11px] text-ink-mute">Illustrative map - distances approximate</p>
      </div>

      <ul className="space-y-3">
        {hotel.pois.map((p) => {
          const Icon = KIND_ICON[p.kind];
          return (
            <li key={p.name} className="flex items-center gap-4 rounded-2xl bg-surface px-4 py-3.5 shadow-card">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent-dark">
                <Icon className="h-5 w-5" />
              </span>
              <span className="flex-1 text-sm font-medium text-ink">{p.name}</span>
              <span className="text-sm tabular-nums text-ink-mute">{p.km} km</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
