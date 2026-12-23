import type { BookedAddon } from '@/types';
import { TAX_RATE } from '@/lib/pricing';
import { useMoney } from '@/context/PrefsContext';

interface PriceBreakdownProps {
  nights: number;
  avg: number;
  subtotal: number;
  discount: number;
  promo?: string;
  addons: BookedAddon[];
  taxes: number;
  fees: number;
  total: number;
}

export default function PriceBreakdown({ nights, avg, subtotal, discount, promo, addons, taxes, fees, total }: PriceBreakdownProps) {
  const money = useMoney();
  const row = 'flex items-center justify-between gap-4 text-sm';
  return (
    <dl className="space-y-3">
      <div className={row}>
        <dt className="text-ink-soft">
          {money(avg)} avg x {nights} {nights === 1 ? 'night' : 'nights'}
        </dt>
        <dd className="font-medium text-ink">{money(subtotal)}</dd>
      </div>
      {discount > 0 && (
        <div className={row}>
          <dt className="text-sage">Promo {promo}</dt>
          <dd className="font-medium text-sage">-{money(discount)}</dd>
        </div>
      )}
      {addons.map((a) => (
        <div key={a.id} className={row}>
          <dt className="text-ink-soft">{a.label}</dt>
          <dd className="font-medium text-ink">{money(a.price)}</dd>
        </div>
      ))}
      <div className={row}>
        <dt className="text-ink-soft">Taxes ({Math.round(TAX_RATE * 100)}%)</dt>
        <dd className="font-medium text-ink">{money(taxes)}</dd>
      </div>
      <div className={row}>
        <dt className="text-ink-soft">Service fee</dt>
        <dd className="font-medium text-ink">{money(fees)}</dd>
      </div>
      <div className="flex items-baseline justify-between border-t border-ink/10 pt-4">
        <dt className="font-semibold text-ink">Total</dt>
        <dd className="font-display text-2xl text-ink">{money(total)}</dd>
      </div>
    </dl>
  );
}
