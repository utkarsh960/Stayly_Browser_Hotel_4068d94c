import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { env } from '../../config/env';
import { prisma } from '../../lib/prisma';
import { errors } from '../../lib/errors';
import { signToken } from '../../middleware/auth';

const AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const USERINFO_URL = 'https://openidconnect.googleapis.com/v1/userinfo';
const STATE_TTL_SECONDS = 10 * 60;
const STATE_PURPOSE = 'google-oauth-state';

const userInfoSchema = z.object({
  sub: z.string().min(1),
  email: z.string().email(),
  email_verified: z.boolean(),
  name: z.string().optional(),
});

const tokenResponseSchema = z.object({
  access_token: z.string().min(1),
});

interface StatePayload {
  purpose: typeof STATE_PURPOSE;
  nonce: string;
}

function isConfigured(): boolean {
  return Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
}

function frontendRedirect(path: string, hash?: string): string {
  const base = env.FRONTEND_URL.replace(/\/$/, '');
  return `${base}${path}${hash ? `#${hash}` : ''}`;
}

function createState(): string {
  const nonce = jwt.sign({ purpose: STATE_PURPOSE, nonce: crypto.randomUUID() } satisfies StatePayload, env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: STATE_TTL_SECONDS,
  });
  return nonce;
}

function verifyState(state: string): void {
  const payload = jwt.verify(state, env.JWT_SECRET, { algorithms: ['HS256'] }) as Partial<StatePayload>;
  if (payload.purpose !== STATE_PURPOSE) {
    throw new Error('Invalid OAuth state purpose');
  }
}

export const googleRouter = Router();

/** Starts the Google sign-in flow by redirecting to Google's consent screen. */
googleRouter.get('/google', (_req, res, next) => {
  if (!isConfigured()) {
    next(errors.serviceUnavailable('Google sign-in is not configured'));
    return;
  }
  const params = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID as string,
    redirect_uri: env.GOOGLE_REDIRECT_URI,
    response_type: 'code',
    scope: 'openid email profile',
    state: createState(),
    prompt: 'select_account',
  });
  res.redirect(302, `${AUTH_URL}?${params.toString()}`);
});

/** Google redirects here with ?code=… or ?error=…; exchanges the code and signs the user in. */
googleRouter.get('/google/callback', async (req, res, next) => {
  try {
    if (!isConfigured()) {
      throw errors.serviceUnavailable('Google sign-in is not configured');
    }

    if (typeof req.query.error === 'string') {
      res.redirect(302, frontendRedirect('/login', 'error=google_denied'));
      return;
    }

    const code = typeof req.query.code === 'string' ? req.query.code : '';
    const state = typeof req.query.state === 'string' ? req.query.state : '';
    if (!code || !state) {
      res.redirect(302, frontendRedirect('/login', 'error=google_invalid'));
      return;
    }

    try {
      verifyState(state);
    } catch {
      // Expired or forged state: never trust the code, send the user back to log in again.
      res.redirect(302, frontendRedirect('/login', 'error=google_state'));
      return;
    }

    const tokenRes = await fetch(TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: env.GOOGLE_CLIENT_ID as string,
        client_secret: env.GOOGLE_CLIENT_SECRET as string,
        redirect_uri: env.GOOGLE_REDIRECT_URI,
        grant_type: 'authorization_code',
      }),
    });
    if (!tokenRes.ok) {
      res.redirect(302, frontendRedirect('/login', 'error=google_exchange'));
      return;
    }
    const { access_token: accessToken } = tokenResponseSchema.parse(await tokenRes.json());

    const infoRes = await fetch(USERINFO_URL, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!infoRes.ok) {
      res.redirect(302, frontendRedirect('/login', 'error=google_exchange'));
      return;
    }
    const info = userInfoSchema.parse(await infoRes.json());
    if (!info.email_verified) {
      res.redirect(302, frontendRedirect('/login', 'error=google_unverified'));
      return;
    }

    const email = info.email.trim().toLowerCase();
    const localPart = email.split('@')[0] ?? 'guest';
    const name = (info.name?.trim() || localPart).slice(0, 80);

    // 1) Returning Google user. 2) Existing email/password account with the same verified email: link it.
    // 3) Otherwise create a new account with no password.
    let user = await prisma.user.findUnique({ where: { googleId: info.sub } });
    if (!user) {
      const byEmail = await prisma.user.findUnique({ where: { email } });
      if (byEmail) {
        user = await prisma.user.update({ where: { id: byEmail.id }, data: { googleId: info.sub } });
      } else {
        user = await prisma.user.create({ data: { email, name, googleId: info.sub, passwordHash: null } });
      }
    }

    res.redirect(302, frontendRedirect('/auth/callback', `token=${encodeURIComponent(signToken(user.id))}`));
  } catch (err) {
    next(err);
  }
});
