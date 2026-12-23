import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { apiRequest, ApiError } from '../lib/api';
import { useAuthStore } from '../store/auth';
import type { AuthResponse } from '../types';

interface AuthPageProps {
  mode: 'login' | 'register';
}

interface LocationState {
  from?: string;
}

export function AuthPage({ mode }: AuthPageProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const setSession = useAuthStore((s) => s.setSession);
  const isRegister = mode === 'register';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: () =>
      apiRequest<AuthResponse>(isRegister ? '/auth/register' : '/auth/login', {
        method: 'POST',
        body: isRegister ? { name, email, password } : { email, password },
      }),
    onSuccess: (data) => {
      setSession(data.user, data.token);
      const from = (location.state as LocationState | null)?.from ?? '/';
      navigate(from, { replace: true });
    },
    onError: (err) => {
      if (err instanceof ApiError && err.status === 400 && err.details) {
        setFormError('Please check the highlighted fields and try again.');
        return;
      }
      setFormError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.');
    },
  });

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    mutation.mutate();
  };

  return (
    <section className="card" style={{ maxWidth: 420, margin: '0 auto' }} aria-labelledby="auth-heading">
      <h1 id="auth-heading">{isRegister ? 'Create your account' : 'Welcome back'}</h1>

      <form onSubmit={onSubmit} noValidate>
        {isRegister && (
          <div className="field">
            <label htmlFor="name">Full name</label>
            <input
              id="name"
              name="name"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={80}
            />
          </div>
        )}
        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={isRegister ? 8 : 1}
            aria-describedby={isRegister ? 'password-hint' : undefined}
          />
          {isRegister && (
            <span id="password-hint" className="muted" style={{ fontSize: '0.85rem' }}>
              At least 8 characters.
            </span>
          )}
        </div>

        {formError && (
          <p className="error-text" role="alert">
            {formError}
          </p>
        )}

        <button type="submit" className="btn btn-brand" style={{ width: '100%' }} disabled={mutation.isPending}>
          {mutation.isPending ? 'Please wait…' : isRegister ? 'Sign up' : 'Log in'}
        </button>
      </form>

      <p className="muted" style={{ marginTop: 16 }}>
        {isRegister ? (
          <>
            Already have an account? <Link to="/login">Log in</Link>
          </>
        ) : (
          <>
            New to Stayly? <Link to="/register">Sign up</Link>
          </>
        )}
      </p>
    </section>
  );
}
