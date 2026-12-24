import { useEffect, useState } from 'react';
// Read once per mount. StrictMode runs effects twice in development, so the token is
// kept in state here instead of being re-read from the URL on the second run.
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import type { AuthUser } from '@/types';

/**
 * Landing page for the Google sign-in redirect. The backend sends the app token
 * in the URL fragment (never the query string), so it stays out of server logs.
 */
export default function OAuthCallbackPage() {
  const navigate = useNavigate();
  const setSession = useAuthStore((s) => s.setSession);
  const [failed, setFailed] = useState(false);
  const [debug, setDebug] = useState('');
  const [token] = useState(() => new URLSearchParams(window.location.hash.replace(/^#/, '')).get('token'));

  useEffect(() => {
    let cancelled = false;

    async function finish() {
      // Remove the token from the address bar and browser history straight away.
      window.history.replaceState(null, '', window.location.pathname);

      if (!token) {
        setFailed(true);
        return;
      }

      try {
        // Verify the token with the server before trusting it. apiRequest reads the
        // token from the store, so set it first and only persist the session once /me succeeds.
        useAuthStore.setState({ token });
        const { user } = await apiRequest<{ user: AuthUser }>('/auth/me', { auth: true });
        if (cancelled) return;
        setSession(user, token);
        navigate('/', { replace: true });
      } catch (err) {
        if (cancelled) return;
        useAuthStore.setState({ token: null, user: null });
        setDebug(String((err as Error)?.message ?? err));
        setFailed(true);
      }
    }

    void finish();
    return () => {
      cancelled = true;
    };
  }, [navigate, setSession, token]);

  if (!failed) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center text-ink-soft" role="status">
        Signing you in with Google…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="text-3xl text-ink">Sign-in did not complete</h1>
      <p className="mt-3 text-ink-soft">The link may have expired or been used already.</p>
      <p data-testid="debug">DEBUG: {debug}</p>
      <Link to="/login" className="mt-6 inline-block font-semibold text-accent hover:underline">
        Back to sign in
      </Link>
    </div>
  );
}
