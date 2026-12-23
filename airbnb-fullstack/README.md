# Stayly — Fullstack Airbnb-style Booking Platform

A production-oriented fullstack app: guests search listings, book date ranges
without double-booking, leave reviews after a completed stay, and hosts manage
their listings.

## Stack

| Layer     | Tech                                                                  |
|-----------|-----------------------------------------------------------------------|
| Frontend  | React 18, Vite, TypeScript, React Router, TanStack Query, Zustand      |
| Backend   | Node 20, Express 4, TypeScript, Zod validation, JWT, bcrypt            |
| Database  | PostgreSQL 16 via Prisma ORM                                           |
| Ops       | Docker, docker-compose, nginx (serves SPA and proxies `/api`), GitHub Actions CI |

## Layout

```
airbnb-fullstack/
├── backend/          Express API (src/), Prisma schema & seed (prisma/)
├── frontend/         React SPA (src/)
├── docker-compose.yml
└── .github/workflows/ci.yml
```

## Quick start (Docker)

```bash
docker compose up --build
```

- App: http://localhost:8080
- API health: http://localhost:4000/api/health

Run migrations and seed data in the backend container once the DB is up:

```bash
docker compose exec backend npx prisma migrate deploy
docker compose exec backend npx tsx prisma/seed.ts
```

Seed account: `host@stayly.dev` / `password123`.

## Local development

```bash
# 1. Database
docker compose up -d db

# 2. Backend
cd backend
cp .env.example .env          # set DATABASE_URL and JWT_SECRET (>= 32 chars)
npm install
npx prisma migrate dev --name init
npx tsx prisma/seed.ts
npm run dev                   # http://localhost:4000

# 3. Frontend (new terminal)
cd frontend
cp .env.example .env
npm install
npm run dev                   # http://localhost:5173 (proxies /api to :4000)
```

## Tests and checks

```bash
cd backend
npm run typecheck
npm test
npm run build
cd ../frontend
npm run build
```

## API overview

| Method | Path                         | Auth | Description                             |
|--------|------------------------------|------|-----------------------------------------|
| GET    | `/api/health`                | –    | Liveness probe                          |
| POST   | `/api/auth/register`         | –    | Create account, returns JWT             |
| POST   | `/api/auth/login`            | –    | Log in, returns JWT                     |
| GET    | `/api/auth/me`               | ✔    | Current user                            |
| GET    | `/api/listings`              | –    | Search (city, price, guests, paging)    |
| GET    | `/api/listings/:id`          | –    | Listing detail with rating summary      |
| POST   | `/api/listings`              | ✔    | Create listing (host)                   |
| PATCH  | `/api/listings/:id`          | ✔    | Update own listing                      |
| DELETE | `/api/listings/:id`          | ✔    | Delete own listing (no active bookings) |
| GET    | `/api/listings/:id/reviews`  | –    | Reviews for a listing                   |
| POST   | `/api/listings/:id/reviews`  | ✔    | Review after a completed stay           |
| POST   | `/api/bookings`              | ✔    | Book dates (serializable, no overlaps)  |
| GET    | `/api/bookings`              | ✔    | My bookings                             |
| POST   | `/api/bookings/:id/cancel`   | ✔    | Cancel a future booking                 |

## Production notes

- Set a strong `JWT_SECRET` and a real `CORS_ORIGIN` through environment variables.
- The API uses bearer tokens stored in `localStorage` for simplicity. For a
  stricter posture, move the token to an `httpOnly`, `Secure`, `SameSite` cookie.
- Payments are not integrated: `totalCents` is computed server-side and
  recorded, but no charge is made. Plug a provider (e.g. Stripe) into the
  booking flow before taking real money.
- Booking overlap prevention relies on Postgres `SERIALIZABLE` transactions.
- Rate limiting is applied to `/api/auth` and to the whole API.
