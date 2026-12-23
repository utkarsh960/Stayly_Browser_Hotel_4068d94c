export const SERVICE_FEE_RATE = 0.1;
export const MAX_NIGHTS = 30;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function countNights(checkIn: Date, checkOut: Date): number {
  return Math.round((checkOut.getTime() - checkIn.getTime()) / MS_PER_DAY);
}

export interface PriceBreakdown {
  nights: number;
  subtotalCents: number;
  serviceFeeCents: number;
  totalCents: number;
}

/**
 * All money is integer cents. The service fee is rounded to the nearest cent
 * so that subtotal + fee always equals the total exactly.
 */
export function priceStay(nights: number, pricePerNightCents: number): PriceBreakdown {
  if (!Number.isInteger(nights) || nights < 1) {
    throw new RangeError('nights must be a positive integer');
  }
  if (!Number.isInteger(pricePerNightCents) || pricePerNightCents < 0) {
    throw new RangeError('pricePerNightCents must be a non-negative integer');
  }
  const subtotalCents = nights * pricePerNightCents;
  const serviceFeeCents = Math.round(subtotalCents * SERVICE_FEE_RATE);
  return {
    nights,
    subtotalCents,
    serviceFeeCents,
    totalCents: subtotalCents + serviceFeeCents,
  };
}
