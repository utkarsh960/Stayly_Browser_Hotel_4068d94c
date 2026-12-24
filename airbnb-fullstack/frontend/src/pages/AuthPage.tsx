import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { toast } from 'sonner';
import { apiRequest, ApiError } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import type { LoginResponse } from '@/types';

interface AuthPageProps {
  mode: 'login' | 'register';
}

export default function AuthPage({ mode }: AuthPageProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const setSession = useAuthStore((s) => s.setSession);
  const isRegister = mode === 'register';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const from = (location.state as { from?: string } | null)?.from ?? '/';

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const data = await apiRequest<LoginResponse>(
        isRegister ? '/auth/register' : '/auth/login',
        {
          method: 'POST',
          body: isRegister ? { name, email, password } : { email, password },
        },
      );
      setSession(data.user, data.token);
      toast.success(isRegister ? 'Account created!' : 'Welcome back!', {
        description: data.user.name,
      });
      navigate(from, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    'w-full rounded-xl border border-ink/15 bg-surface px-4 py-3 pl-11 text-[15px] text-ink outline-none transition placeholder:text-ink-mute/60 focus:border-accent focus:ring-4 focus:ring-accent/15';

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <div className="rounded-[32px] bg-surface p-8 shadow-lift sm:p-10">
        <h1 className="text-4xl text-ink">
          {isRegister ? 'Create account' : 'Welcome back'}
        </h1>
        <p className="mt-2 text-ink-soft">
          {isRegister
            ? 'Join Stayly to save stays and track bookings.'
            : 'Sign in to see your bookings and saved stays.'}
        </p>

        {error && (
          <div className="mt-5 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} noValidate className="mt-7 space-y-4">
          {isRegister && (
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute" />
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                maxLength={80}
                className={inputClass}
              />
            </div>
          )}

          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute" />
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className={inputClass}
            />
          </div>

          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute" />
            <input
              id="password"
              name="password"
              type={showPw ? 'text' : 'password'}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              placeholder={isRegister ? 'At least 8 characters' : 'Your password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={isRegister ? 8 : 1}
              className={inputClass}
            />
            <button
              type="button"
              aria-label={showPw ? 'Hide password' : 'Show password'}
              onClick={() => setShowPw((s) => !s)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-mute hover:text-ink"
            >
              {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {!isRegister && (
            <div className="rounded-xl bg-sunken px-4 py-3 text-sm text-ink-soft">
              Seed account: <code className="font-mono text-ink">host@stayly.dev</code> /{' '}
              <code className="font-mono text-ink">password123</code>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full rounded-full bg-accent px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-accent/90 disabled:opacity-60"
          >
            {loading
              ? 'Please wait…'
              : isRegister
                ? 'Create account'
                : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-soft">
          {isRegister ? (
            <>
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-accent hover:underline">
                Sign in
              </Link>
            </>
          ) : (
            <>
              New to Stayly?{' '}
              <Link to="/register" className="font-semibold text-accent hover:underline">
                Create account
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
