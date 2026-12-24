import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, X } from 'lucide-react';
import type { Hotel } from '@/types';
import { cn } from '@/lib/utils';
import { photo } from '@/lib/data';
import { stayQuery, type Stay } from '@/lib/search';
import { useMoney } from '@/context/PrefsContext';
import { Stars } from '@/components/StarRating';
import { buttonClass } from '@/components/ui';

interface Point {
  hotel: Hotel;
  x: number;
  y: number;
}

// Fit all hotels inside the frame with comfortable padding. Positions use real coordinates.
function project(hotels: Hotel[], zoom: number): Point[] {
  if (hotels.length === 0) return [];
  const lats = hotels.map((h) => h.lat);
  const lngs = hotels.map((h) => h.lng);
  const cLat = (Math.max(...lats) + Math.min(...lats)) / 2;
  const cLng = (Math.max(...lngs) + Math.min(...lngs)) / 2;
  const latSpan = Math.max(Math.max(...lats) - Math.min(...lats), 0.02);
  const lngSpan = Math.max(Math.max(...lngs) - Math.min(...lngs), 0.02);
  const scale = 62 * zoom;
  return hotels.map((hotel) => ({
    hotel,
    x: 50 + ((hotel.lng - cLng) / lngSpan) * scale,
    y: 50 - ((hotel.lat - cLat) / latSpan) * scale,
  }));
}

export function MapBackdrop() {
  const fill = (v: string) => ({ fill: `rgb(var(--${v}))` });
  const stroke = (v: string) => ({ stroke: `rgb(var(--${v}))` });
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      <defs>
        <pattern id="map-grid" width="6" height="6" patternUnits="userSpaceOnUse">
          <path d="M 6 0 L 0 0 0 6" fill="none" style={stroke('map-grid')} strokeWidth="0.25" vectorEffect="non-scaling-stroke" />
        </pattern>
      </defs>
      <rect width="100" height="100" style={fill('map-land')} />
      <rect width="100" height="100" fill="url(#map-grid)" />
      <path d="M-5 78 C 20 62, 38 90, 62 74 S 96 60, 108 70 L108 108 L-5 108 Z" style={fill('map-water')} />
      <ellipse cx="22" cy="28" rx="14" ry="9" style={fill('map-green')} />
      <ellipse cx="80" cy="22" rx="11" ry="7" style={fill('map-green')} />
      <ellipse cx="70" cy="50" rx="9" ry="6" style={fill('map-green')} opacity="0.7" />
      <path d="M-5 40 C 25 35, 45 55, 70 42 S 95 30, 108 36" fill="none" style={stroke('map-road')} strokeWidth="3" vectorEffect="non-scaling-stroke" />
      <path d="M35 -5 C 40 25, 30 50, 46 70 S 55 95, 52 108" fill="none" style={stroke('map-road')} strokeWidth="3" vectorEffect="non-scaling-stroke" />
      <path d="M-5 15 L108 55" fill="none" style={stroke('map-road')} strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
      <path d="M75 -5 C 70 30, 85 60, 80 108" fill="none" style={stroke('map-road')} strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

interface MapViewProps {
  hotels: Hotel[];
  stay: Stay;
  activeId: string | null;
  onActive: (id: string | null) => void;
  className?: string;
}

export default function MapView({ hotels, stay, activeId, onActive, className }: MapViewProps) {
  const money = useMoney();
  const [zoom, setZoom] = useState(1);
  const [selected, setSelected] = useState<string | null>(null);
  const points = useMemo(() => project(hotels, zoom), [hotels, zoom]);
  const sel = hotels.find((h) => h.id === selected) ?? null;

  return (
    <div className={cn('relative min-h-[420px] overflow-hidden rounded-[28px] border border-ink/10 shadow-card', className)}>
      <MapBackdrop />

      <div className="glass absolute left-4 top-4 rounded-full px-3 py-1.5 text-xs font-medium text-ink-soft">
        {hotels.length} {hotels.length === 1 ? 'stay' : 'stays'} on the map
      </div>

      <div className="glass absolute right-4 top-4 flex flex-col overflow-hidden rounded-xl">
        <button type="button" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.2).toFixed(1)))} className="p-2.5 hover:bg-ink/10">
          <Plus className="h-4 w-4" />
        </button>
        <button type="button" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(1)))} className="border-t border-ink/10 p-2.5 hover:bg-ink/10">
          <Minus className="h-4 w-4" />
        </button>
      </div>

      {points.map(({ hotel, x, y }) => {
        const isOn = hotel.id === activeId || hotel.id === selected;
        return (
          <button
            key={hotel.id}
            type="button"
            onMouseEnter={() => onActive(hotel.id)}
            onMouseLeave={() => onActive(null)}
            onClick={() => setSelected(hotel.id === selected ? null : hotel.id)}
            style={{ left: `${x}%`, top: `${y}%` }}
            className={cn(
              'absolute -translate-x-1/2 -translate-y-1/2 rounded-full px-3 py-1.5 text-sm font-semibold shadow-card transition-all duration-200',
              isOn ? 'z-20 scale-110 bg-accent text-white shadow-glow' : 'z-10 bg-surface text-ink hover:scale-105'
            )}
            aria-label={`${hotel.name}, ${money(hotel.fromPrice)} per night`}
          >
            {money(hotel.fromPrice)}
          </button>
        );
      })}

      {sel && (
        <div className="glass absolute inset-x-4 bottom-4 z-30 flex gap-4 rounded-2xl p-3 shadow-lift animate-in fade-in slide-in-from-bottom-4 sm:inset-x-auto sm:left-4 sm:w-[380px]">
          <img src={photo(sel.images[0], 300)} alt={sel.name} className="h-24 w-24 shrink-0 rounded-xl object-cover" />
          <div className="min-w-0 flex-1">
            <Stars count={sel.stars} />
            <p className="truncate font-display text-lg leading-tight text-ink">{sel.name}</p>
            <p className="truncate text-xs text-ink-mute">
              {sel.city}, {sel.country}
            </p>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-sm">
                <span className="font-semibold text-ink">{money(sel.fromPrice)}</span>
                <span className="text-ink-mute"> / night</span>
              </span>
              <Link to={`/hotels/${sel.id}?${stayQuery(stay)}`} className={buttonClass({ size: 'sm', variant: 'dark' })}>
                View
              </Link>
            </div>
          </div>
          <button type="button" aria-label="Close" onClick={() => setSelected(null)} className="self-start rounded-full p-1 text-ink-mute hover:bg-ink/5">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
