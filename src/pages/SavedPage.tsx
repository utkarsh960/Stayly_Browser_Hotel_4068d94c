import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { getHotel } from '@/lib/data';
import { defaultStay, nightsBetween } from '@/lib/dates';
import { usePrefs } from '@/context/PrefsContext';
import HotelCard from '@/components/HotelCard';
import { buttonClass } from '@/components/ui';

export default function SavedPage() {
  const { saved, recent } = usePrefs();
  const stay = { destination: '', ...defaultStay(), guests: 2 };
  const nights = nightsBetween(stay.checkIn, stay.checkOut);
  const hotels = saved.map((id) => getHotel(id)).filter((h): h is NonNullable<typeof h> => Boolean(h));
  const recents = recent.filter((id) => !saved.includes(id)).map((id) => getHotel(id)).filter((h): h is NonNullable<typeof h> => Boolean(h)).slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-5xl text-ink sm:text-6xl">Saved stays</h1>
      <p className="mt-3 text-ink-soft">Keep a shortlist and compare when you are ready to book.</p>

      {hotels.length === 0 ? (
        <div className="mt-10 rounded-[32px] border border-dashed border-ink/20 bg-surface/60 p-16 text-center">
          <Heart className="mx-auto h-10 w-10 text-ink-mute" />
          <h2 className="mt-4 text-2xl text-ink">Nothing saved yet</h2>
          <p className="mt-2 text-ink-soft">Tap the heart on any stay to keep it here.</p>
          <Link to="/search" className={buttonClass({ className: 'mt-6' })}>
            Browse stays
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {hotels.map((h) => (
            <HotelCard key={h.id} hotel={h} stay={stay} nights={nights} layout="grid" />
          ))}
        </div>
      )}

      {recents.length > 0 && (
        <section className="mt-20">
          <h2 className="text-3xl text-ink">Recently viewed</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {recents.map((h) => (
              <HotelCard key={h.id} hotel={h} stay={stay} nights={nights} layout="grid" showCompare={false} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
