import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { addDays, addMonths, formatMonthYear, formatShort, formatWeekday, monthGrid, nightsBetween, startOfMonth, todayISO } from '@/lib/dates';
import { nightlyRate } from '@/lib/pricing';
import { useCompactMoney } from '@/context/PrefsContext';

interface Props {
  checkIn: string;
  checkOut: string;
  onChange: (checkIn: string, checkOut: string) => void;
  // When set, each day shows the nightly price for this base rate.
  priceBase?: number;
  align?: 'left' | 'right';
  className?: string;
}

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function Month({
  month,
  draftIn,
  draftOut,
  hover,
  priceBase,
  onPick,
  onHover,
}: {
  month: string;
  draftIn: string;
  draftOut: string | null;
  hover: string | null;
  priceBase?: number;
  onPick: (d: string) => void;
  onHover: (d: string | null) => void;
}) {
  const compact = useCompactMoney();
  const today = todayISO();
  const weeks = useMemo(() => monthGrid(month), [month]);
  const avg = useMemo(() => {
    if (!priceBase) return 0;
    const days = weeks.flat().filter((d): d is string => !!d && d >= today);
    return days.length ? days.reduce((s, d) => s + nightlyRate(priceBase, d), 0) / days.length : 0;
  }, [weeks, priceBase, today]);

  const rangeEnd = draftOut ?? (hover && hover > draftIn ? hover : null);

  return (
    <div className="w-[280px]">
      <p className="mb-3 text-center font-display text-lg text-ink">{formatMonthYear(month)}</p>
      <div className="grid grid-cols-7 text-center text-[11px] font-semibold uppercase tracking-wider text-ink-mute">
        {WEEKDAYS.map((w) => (
          <span key={w} className="py-1.5">
            {w}
          </span>
        ))}
      </div>
      <div onMouseLeave={() => onHover(null)}>
        {weeks.map((week, wi) => (
          <div key={wi} className="grid grid-cols-7">
            {week.map((d, di) => {
              if (!d) return <span key={di} className="h-11" />;
              const past = d < today;
              const isIn = d === draftIn;
              const isOut = d === draftOut;
              const inRange = rangeEnd !== null && d > draftIn && d < rangeEnd;
              const price = priceBase ? nightlyRate(priceBase, d) : null;
              const cheap = price !== null && avg > 0 && price < avg * 0.97;
              return (
                <button
                  key={di}
                  type="button"
                  disabled={past}
                  onClick={() => onPick(d)}
                  onMouseEnter={() => onHover(d)}
                  aria-label={`${formatWeekday(d)} ${formatShort(d)}`}
                  aria-pressed={isIn || isOut}
                  className={cn(
                    'relative flex h-11 flex-col items-center justify-center text-sm transition',
                    past && 'cursor-not-allowed text-ink-mute/30',
                    !past && !isIn && !isOut && !inRange && 'rounded-xl hover:bg-ink/[0.07]',
                    inRange && 'bg-accent/15',
                    (isIn || isOut) && 'z-10 rounded-xl bg-accent text-white shadow-glow',
                    isIn && rangeEnd && 'rounded-r-none',
                    isOut && 'rounded-l-none'
                  )}
                >
                  <span className="font-medium leading-none">{Number(d.slice(8))}</span>
                  {price !== null && !past && (
                    <span className={cn('mt-0.5 text-[9.5px] leading-none', isIn || isOut ? 'text-white/85' : cheap ? 'font-semibold text-sage' : 'text-ink-mute')}>
                      {compact(price)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DateRangePicker({ checkIn, checkOut, onChange, priceBase, align = 'left', className }: Props) {
  const [open, setOpen] = useState(false);
  const [draftIn, setDraftIn] = useState(checkIn);
  const [draftOut, setDraftOut] = useState<string | null>(checkOut);
  const [picking, setPicking] = useState<'in' | 'out'>('in');
  const [hover, setHover] = useState<string | null>(null);
  const [month, setMonth] = useState(startOfMonth(checkIn));
  const ref = useRef<HTMLDivElement>(null);
  const thisMonth = startOfMonth(todayISO());

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  function show(which: 'in' | 'out') {
    setDraftIn(checkIn);
    setDraftOut(which === 'out' ? null : checkOut);
    setPicking(which);
    setMonth(startOfMonth(checkIn) < thisMonth ? thisMonth : startOfMonth(checkIn));
    setOpen(true);
  }

  function pick(d: string) {
    if (picking === 'in' || draftOut !== null || d <= draftIn) {
      setDraftIn(d);
      setDraftOut(null);
      setPicking('out');
      return;
    }
    onChange(draftIn, d);
    setDraftOut(d);
    setOpen(false);
  }

  const nights = draftOut ? nightsBetween(draftIn, draftOut) : 0;
  const field = (label: string, value: string, which: 'in' | 'out') => (
    <button
      type="button"
      onClick={() => show(which)}
      aria-haspopup="dialog"
      aria-expanded={open}
      className={cn('block rounded-2xl px-4 py-3 text-left transition hover:bg-ink/[0.05] lg:py-2', open && picking === which && 'bg-ink/[0.06]')}
    >
      <span className="block text-[11px] font-semibold uppercase tracking-wider text-ink-mute">{label}</span>
      <span className="mt-0.5 block text-[15px] font-medium text-ink">
        {formatShort(value)} <span className="font-normal text-ink-mute">{formatWeekday(value)}</span>
      </span>
    </button>
  );

  return (
    <div ref={ref} className={cn('relative', className)}>
      <div className="grid grid-cols-2">
        {field('Check-in', checkIn, 'in')}
        {field('Check-out', checkOut, 'out')}
      </div>

      {open && (
        <div
          role="dialog"
          aria-label="Choose dates"
          className={cn(
            'glass absolute top-full z-[70] mt-3 max-w-[calc(100vw-1.5rem)] rounded-3xl p-5 shadow-lift animate-in fade-in zoom-in-95',
            align === 'right' ? 'right-0' : 'left-0'
          )}
        >
          <div className="relative flex gap-8">
            <button
              type="button"
              onClick={() => setMonth(addMonths(month, -1))}
              disabled={month <= thisMonth}
              aria-label="Previous month"
              className="absolute -left-1 top-0 z-10 flex h-8 w-8 items-center justify-center rounded-full transition hover:bg-ink/10 disabled:opacity-25"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setMonth(addMonths(month, 1))}
              aria-label="Next month"
              className="absolute -right-1 top-0 z-10 flex h-8 w-8 items-center justify-center rounded-full transition hover:bg-ink/10"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <Month month={month} draftIn={draftIn} draftOut={draftOut} hover={hover} priceBase={priceBase} onPick={pick} onHover={setHover} />
            <div className="hidden md:block">
              <Month month={addMonths(month, 1)} draftIn={draftIn} draftOut={draftOut} hover={hover} priceBase={priceBase} onPick={pick} onHover={setHover} />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-ink/10 pt-4 text-sm">
            <span className="text-ink-soft">
              {draftOut ? (
                <>
                  <strong className="text-ink">
                    {nights} {nights === 1 ? 'night' : 'nights'}
                  </strong>{' '}
                  - {formatShort(draftIn)} to {formatShort(draftOut)}
                </>
              ) : (
                'Now pick your check-out day'
              )}
            </span>
            {priceBase ? <span className="text-xs text-sage">Green days are the cheapest</span> : null}
          </div>
        </div>
      )}
    </div>
  );
}

export function shiftStay(checkIn: string, checkOut: string, days: number) {
  return { checkIn: addDays(checkIn, days), checkOut: addDays(checkOut, days) };
}
