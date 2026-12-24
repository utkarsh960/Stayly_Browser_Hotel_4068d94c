import { Link } from 'react-router-dom';
import { buttonClass } from '@/components/ui';

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-32 text-center">
      <p className="font-display text-9xl text-accent">404</p>
      <h1 className="mt-4 text-4xl text-ink">This page took a different flight</h1>
      <p className="mt-3 text-ink-soft">The page you are looking for does not exist. Let us get you back on track.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link to="/" className={buttonClass({ variant: 'dark' })}>
          Home
        </Link>
        <Link to="/search" className={buttonClass({ variant: 'outline' })}>
          Browse stays
        </Link>
      </div>
    </div>
  );
}
