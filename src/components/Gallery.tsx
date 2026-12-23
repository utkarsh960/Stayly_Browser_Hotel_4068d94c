import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Images, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { photo } from '@/lib/data';
import Photo from '@/components/Photo';

export default function Gallery({ images, name }: { images: string[]; name: string }) {
  const [lightbox, setLightbox] = useState<number | null>(null);
  const count = images.length;

  const step = useCallback((dir: number) => setLightbox((i) => (i === null ? i : (i + dir + count) % count)), [count]);

  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox, step]);

  const tile = (i: number, className?: string) => (
    <button
      key={i}
      type="button"
      onClick={() => setLightbox(i)}
      aria-label={`Open photo ${i + 1} of ${count}`}
      className={cn('group relative overflow-hidden', className)}
    >
      <Photo
        src={photo(images[i], i === 0 ? 1400 : 700)}
        alt={`${name} photo ${i + 1}`}
        className="h-full w-full"
        imgClassName="transition-transform duration-700 group-hover:scale-105"
        eager={i === 0}
      />
      <span className="absolute inset-0 bg-black/0 transition group-hover:bg-black/10" />
    </button>
  );

  return (
    <>
      <div className="relative grid h-[320px] grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-[32px] sm:h-[440px] lg:h-[520px]">
        {tile(0, 'col-span-4 row-span-2 md:col-span-2')}
        {images.slice(1, 5).map((_, k) => tile(k + 1, 'hidden md:block'))}
        <button
          type="button"
          onClick={() => setLightbox(0)}
          className="glass absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-ink transition hover:bg-surface"
        >
          <Images className="h-4 w-4" />
          Show all {count} photos
        </button>
      </div>

      {lightbox !== null && (
        <div className="fixed inset-0 z-[100] flex flex-col bg-black/95 animate-in fade-in" role="dialog" aria-modal="true" aria-label={`${name} photos`}>
          <div className="flex items-center justify-between px-4 py-4 text-white sm:px-8">
            <span className="text-sm">
              {lightbox + 1} / {count}
            </span>
            <button type="button" onClick={() => setLightbox(null)} aria-label="Close gallery" className="rounded-full p-2 transition hover:bg-white/10">
              <X className="h-6 w-6" />
            </button>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20">
            <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className="absolute left-3 z-10 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20 sm:left-8">
              <ChevronLeft className="h-6 w-6" />
            </button>
            <img src={photo(images[lightbox], 1800)} alt={`${name} photo ${lightbox + 1}`} className="max-h-full max-w-full rounded-2xl object-contain" />
            <button type="button" onClick={() => step(1)} aria-label="Next photo" className="absolute right-3 z-10 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20 sm:right-8">
              <ChevronRight className="h-6 w-6" />
            </button>
          </div>
          <ul className="no-scrollbar flex justify-center gap-2 overflow-x-auto px-4 py-5">
            {images.map((src, i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => setLightbox(i)}
                  aria-label={`Go to photo ${i + 1}`}
                  className={cn('h-14 w-20 overflow-hidden rounded-lg border-2 transition', i === lightbox ? 'border-accent' : 'border-transparent opacity-60 hover:opacity-100')}
                >
                  <img src={photo(src, 200)} alt="" className="h-full w-full object-cover" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
