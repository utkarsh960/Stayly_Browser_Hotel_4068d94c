import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { scoreLabel } from '@/lib/data';

export function Stars({ count, className }: { count: number; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-0.5 text-accent', className)} aria-label={`${count} star hotel`}>
      {Array.from({ length: count }).map((_, i) => (
        <Star key={i} className="h-3.5 w-3.5 fill-current" />
      ))}
    </span>
  );
}

export function ScoreBadge({ rating, reviewCount, className }: { rating: number; reviewCount?: number; className?: string }) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <span className="flex h-9 min-w-9 items-center justify-center rounded-lg rounded-bl-none bg-ink px-2 text-sm font-semibold text-canvas">
        {rating.toFixed(1)}
      </span>
      <span className="leading-tight">
        <span className="block text-sm font-semibold text-ink">{scoreLabel(rating)}</span>
        {reviewCount !== undefined && (
          <span className="block text-xs text-ink-mute">{reviewCount.toLocaleString()} reviews</span>
        )}
      </span>
    </div>
  );
}
