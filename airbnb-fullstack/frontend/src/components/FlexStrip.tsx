import { useMemo } from 'react';
import { TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { addDays, formatShort, nightsBetween } from '@/lib/dates';
import { quote } from '@/lib/pricing';
import { useMoney } from '@/context/PrefsContext';
import type { Stay } from '@/lib/search';

interface FlexStripProps {
  stay: Stay;
  base: number;
  onPick: (checkIn: string, checkOut: string) => void;
}

// Shows what the same length of stay costs when it starts a few days earlier or later.
export default function FlexStrip({ stay, base, onPick }: FlexStripProps) {
  const money = useMoney();
  const nights = Math.max(1, nightsBetween(stay.checkIn, stay.checkOut));
  const options = useMemo(() => {
    return [-7, -4, -2, 0, 2, 4, 7].map((shift) => {
      const checkIn = addDays(stay.checkIn, shift);
      const checkOut = addDays(checkIn, nights);
      return { shift, checkIn, checkOut, total: quote(base, checkIn, checkOut).subtotal };
    });
  }, [stay.checkIn, nights, base]);

  const cheapest = Math.min(...options.map((o) => o.total));
  const max = Math.max(...options.map((o) => o.total));
  const current = options.find((o) => o.shift === 0);
  const saving = current ? current.total - cheapest : 0;

  return (
    <div className="rounded-[28px] bg-surface p-5 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-lg text-ink">Flexible on dates?</h3>
          <p className="text-sm text-ink-mute">Same {nights}-night stay, starting earlier or later</p>
        </div>
        {saving > 0 && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <TrendingDown className="h-3.5 w-3.5" />
            Save up to {money(saving)}
          </span>
        )}
      </div>
      <ul className="mt-5 grid grid-cols-7 items-end gap-2">
        {options.map((o) => {
          const isNow = o.shift === 0;
          const isCheap = o.total === cheapest;
          return (
            <li key={o.shift}>
              <button
                type="button"
                onClick={() => onPick(o.checkIn, o.checkOut)}
                aria-label={`Start ${formatShort(o.checkIn)}, ${money(o.total)}`}
                aria-pressed={isNow}
                className="group flex w-full flex-col items-center gap-1.5"
              >
                <span className={cn('text-[11px] font-semibold', isCheap ? 'text-sage' : 'text-ink-mute')}>{money(o.total)}</span>
                <span className="flex h-16 w-full items-end">
                  <span
                    className={cn(
                      'w-full rounded-t-lg transition-all duration-300 group-hover:opacity-100',
                      isNow ? 'bg-accent' : isCheap ? 'bg-sage/80' : 'bg-ink/15 group-hover:bg-ink/25'
                    )}
                    style={{ height: `${28 + (o.total / max) * 72}%` }}
                  />
                </span>
                <span className={cn('text-[11px]', isNow ? 'font-semibold text-ink' : 'text-ink-mute')}>{formatShort(o.checkIn)}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
