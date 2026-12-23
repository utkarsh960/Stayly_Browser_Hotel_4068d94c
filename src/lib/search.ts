import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { addDays, defaultStay, nightsBetween } from '@/lib/dates';

export interface Stay {
  destination: string;
  checkIn: string;
  checkOut: string;
  guests: number;
}

const ISO = /^\d{4}-\d{2}-\d{2}$/;

export function readStay(p: URLSearchParams): Stay {
  const d = defaultStay();
  let checkIn = p.get('checkIn') ?? '';
  if (!ISO.test(checkIn)) checkIn = d.checkIn;
  let checkOut = p.get('checkOut') ?? '';
  if (!ISO.test(checkOut) || checkOut <= checkIn) checkOut = addDays(checkIn, 3);
  const g = parseInt(p.get('guests') ?? '2', 10);
  const guests = Number.isFinite(g) ? Math.min(8, Math.max(1, g)) : 2;
  return { destination: p.get('dest') ?? '', checkIn, checkOut, guests };
}

export function stayQuery(s: Stay, extra: Record<string, string> = {}): string {
  const q = new URLSearchParams();
  if (s.destination) q.set('dest', s.destination);
  q.set('checkIn', s.checkIn);
  q.set('checkOut', s.checkOut);
  q.set('guests', String(s.guests));
  Object.entries(extra).forEach(([k, v]) => q.set(k, v));
  return q.toString();
}

export function useStay() {
  const [params, setParams] = useSearchParams();
  const stay = useMemo(() => readStay(params), [params]);
  const nights = nightsBetween(stay.checkIn, stay.checkOut);

  const update = useCallback(
    (patch: Partial<Stay>) => {
      const next = { ...readStay(params), ...patch };
      if (next.checkOut <= next.checkIn) next.checkOut = addDays(next.checkIn, 1);
      const q = new URLSearchParams(params);
      if (next.destination) q.set('dest', next.destination);
      else q.delete('dest');
      q.set('checkIn', next.checkIn);
      q.set('checkOut', next.checkOut);
      q.set('guests', String(next.guests));
      setParams(q, { replace: true });
    },
    [params, setParams]
  );

  return { stay, nights, update };
}
