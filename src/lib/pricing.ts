import type { BookedAddon, Room } from '@/types';
import { addDays, nightsBetween, parseISO } from '@/lib/dates';

export const TAX_RATE = 0.12;
export const SERVICE_FEE = 14;

export const round2 = (n: number) => Math.round(n * 100) / 100;

const SEASON = [1.0, 0.95, 0.95, 1.0, 1.0, 1.08, 1.18, 1.2, 1.0, 0.97, 0.96, 1.12];

// Nightly price moves with the weekday and the season, so dates really change what you pay.
export function nightlyRate(base: number, iso: string): number {
  const d = parseISO(iso);
  const dow = d.getDay();
  const weekend = dow === 5 || dow === 6 ? 1.15 : 1;
  return Math.round((base * weekend * SEASON[d.getMonth()]) / 5) * 5;
}

export interface Quote {
  nights: number;
  avg: number;
  subtotal: number;
  discount: number;
  taxes: number;
  fees: number;
  addons: number;
  total: number;
}

export interface QuoteOptions {
  addons?: number;
  promoPct?: number;
}

export function quote(base: number, checkIn: string, checkOut: string, opts: QuoteOptions = {}): Quote {
  const nights = nightsBetween(checkIn, checkOut);
  let subtotal = 0;
  for (let i = 0; i < nights; i++) subtotal += nightlyRate(base, addDays(checkIn, i));
  const discount = round2(subtotal * (opts.promoPct ?? 0));
  const taxes = round2((subtotal - discount) * TAX_RATE);
  const fees = nights > 0 ? SERVICE_FEE : 0;
  const addons = opts.addons ?? 0;
  const total = round2(subtotal - discount + taxes + fees + addons);
  return { nights, avg: nights > 0 ? Math.round(subtotal / nights) : base, subtotal, discount, taxes, fees, addons, total };
}

export interface AddonDef {
  id: string;
  label: string;
  hint: string;
  price: number;
  per: 'stay' | 'guest-night';
}

export const ADDONS: AddonDef[] = [
  { id: 'transfer', label: 'Private airport transfer', hint: 'Driver meets you at arrivals', price: 45, per: 'stay' },
  { id: 'breakfast', label: 'Daily breakfast', hint: 'Per guest, per night', price: 22, per: 'guest-night' },
  { id: 'late', label: 'Late check-out until 4 pm', hint: 'Subject to availability', price: 35, per: 'stay' },
  { id: 'welcome', label: 'Welcome bottle and flowers', hint: 'Waiting in your room', price: 60, per: 'stay' },
];

export function priceAddons(ids: string[], nights: number, guests: number): BookedAddon[] {
  return ADDONS.filter((a) => ids.includes(a.id)).map((a) => ({
    id: a.id,
    label: a.label,
    price: a.per === 'stay' ? a.price : a.price * nights * guests,
  }));
}

export const PROMOS: Record<string, number> = { STAYLY10: 0.1, WELCOME15: 0.15 };

// Deterministic mock availability: the entry room is always bookable,
// the pricier rooms are sometimes scarce or sold out for a given check-in date.
function hash(s: string): number {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function roomsLeft(room: Room, checkIn: string, index: number): number {
  const h = hash(room.id + checkIn);
  if (index === 0) return 2 + (h % 6);
  const n = h % 7;
  if (n === 0) return 0;
  if (n <= 2) return n;
  return 4 + n;
}

export function hashOf(s: string): number {
  return hash(s);
}

// Free cancellation until 48 hours before check-in; after that the first night is kept.
export function refundFor(total: number, firstNight: number, checkIn: string, now = new Date()): number {
  const cutoff = parseISO(checkIn).getTime() - 48 * 3600 * 1000;
  return now.getTime() <= cutoff ? total : Math.max(0, round2(total - firstNight));
}
