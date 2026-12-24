import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { getHotel, photo } from '@/lib/data';
import { usePrefs } from '@/context/PrefsContext';
import { buttonClass } from '@/components/ui';

export default function CompareTray() {
  const { compare, toggleCompare, clearCompare } = usePrefs();
  if (compare.length === 0) return null;
  const items = compare.map((id) => getHotel(id)).filter((h): h is NonNullable<typeof h> => Boolean(h));

  return (
    <div className="glass fixed inset-x-3 bottom-24 z-[60] mx-auto flex max-w-xl items-center gap-3 rounded-full p-2 pl-3 shadow-lift animate-in slide-in-from-bottom-6 fade-in md:bottom-6">
      <ul className="flex -space-x-2">
        {items.map((h) => (
          <li key={h.id} className="group relative">
            <img src={photo(h.images[0], 120)} alt={h.name} title={h.name} className="h-10 w-10 rounded-full border-2 border-surface object-cover" />
            <button
              type="button"
              onClick={() => toggleCompare(h.id)}
              aria-label={`Remove ${h.name} from comparison`}
              className="absolute -right-1 -top-1 hidden h-4 w-4 items-center justify-center rounded-full bg-ink text-canvas group-hover:flex"
            >
              <X className="h-3 w-3" />
            </button>
          </li>
        ))}
      </ul>
      <p className="flex-1 text-sm font-medium text-ink">
        {items.length} of 3 to compare
      </p>
      <button type="button" onClick={clearCompare} className="text-xs font-medium text-ink-mute hover:text-ink">
        Clear
      </button>
      {items.length >= 2 ? (
        <Link to={`/compare?ids=${items.map((h) => h.id).join(',')}`} className={buttonClass({ size: 'sm' })}>
          Compare
        </Link>
      ) : (
        <span className={buttonClass({ size: 'sm', variant: 'outline', className: 'pointer-events-none opacity-60' })}>Pick one more</span>
      )}
    </div>
  );
}
