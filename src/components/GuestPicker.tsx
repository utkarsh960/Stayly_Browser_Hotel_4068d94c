import { useEffect, useRef, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface GuestPickerProps {
  value: number;
  onChange: (value: number) => void;
  label?: string;
  className?: string;
  align?: 'left' | 'right';
}

export default function GuestPicker({ value, onChange, label = 'Guests', className, align = 'left' }: GuestPickerProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  return (
    <div ref={ref} className={cn('relative', className)}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="block w-full rounded-2xl px-4 py-3 text-left transition hover:bg-ink/[0.05] lg:py-2"
        aria-haspopup="true"
        aria-expanded={open}
      >
        <span className="block text-[11px] font-semibold uppercase tracking-wider text-ink-mute">{label}</span>
        <span className="mt-0.5 block text-[15px] font-medium text-ink">
          {value} {value === 1 ? 'guest' : 'guests'}
        </span>
      </button>
      {open && (
        <div
          className={cn(
            'glass absolute top-full z-[70] mt-3 w-64 rounded-2xl p-4 shadow-lift animate-in fade-in zoom-in-95',
            align === 'right' ? 'right-0' : 'left-0'
          )}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-ink">Guests</p>
              <p className="text-xs text-ink-mute">Adults and children</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onChange(Math.max(1, value - 1))}
                disabled={value <= 1}
                aria-label="Fewer guests"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/20 transition hover:border-ink disabled:opacity-30"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-4 text-center text-sm font-semibold tabular-nums text-ink">{value}</span>
              <button
                type="button"
                onClick={() => onChange(Math.min(8, value + 1))}
                disabled={value >= 8}
                aria-label="More guests"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/20 transition hover:border-ink disabled:opacity-30"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
