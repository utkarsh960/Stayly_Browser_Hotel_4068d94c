import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PhotoProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
}

export default function Photo({ src, alt, className, imgClassName, eager }: PhotoProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={cn('shimmer-bg relative overflow-hidden', className)}>
      {failed ? (
        <div className="absolute inset-0 flex items-center justify-center text-ink-mute/50">
          <ImageOff className="h-8 w-8" />
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailed(true)}
          className={cn('h-full w-full object-cover', imgClassName)}
        />
      )}
    </div>
  );
}
