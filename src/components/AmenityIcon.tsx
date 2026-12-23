import {
  Car,
  Coffee,
  Dumbbell,
  PawPrint,
  Plane,
  Snowflake,
  Sparkles,
  Umbrella,
  UtensilsCrossed,
  Waves,
  Wifi,
  Wine,
  type LucideIcon,
} from 'lucide-react';
import type { Amenity } from '@/types';

export const AMENITY_META: Record<Amenity, { label: string; icon: LucideIcon }> = {
  wifi: { label: 'Free Wi-Fi', icon: Wifi },
  pool: { label: 'Swimming pool', icon: Waves },
  spa: { label: 'Spa & wellness', icon: Sparkles },
  breakfast: { label: 'Breakfast', icon: Coffee },
  parking: { label: 'Free parking', icon: Car },
  gym: { label: 'Fitness centre', icon: Dumbbell },
  restaurant: { label: 'Restaurant', icon: UtensilsCrossed },
  bar: { label: 'Bar & lounge', icon: Wine },
  beach: { label: 'Beach access', icon: Umbrella },
  ac: { label: 'Air conditioning', icon: Snowflake },
  airport: { label: 'Airport transfer', icon: Plane },
  pets: { label: 'Pet friendly', icon: PawPrint },
};

export function AmenityIcon({ name, className }: { name: Amenity; className?: string }) {
  const Icon = AMENITY_META[name].icon;
  return <Icon className={className} />;
}
