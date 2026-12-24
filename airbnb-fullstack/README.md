# Stayly — Fullstack Airbnb-style Booking Platform

A production-oriented fullstack app: guests search listings, book date ranges
without double-booking, leave reviews after a completed stay, and hosts manage
their listings.

---

## Stack

| Layer     | Tech                                                                      |
|-----------|---------------------------------------------------------------------------|
| Frontend  | React 18, Vite, TypeScript, React Router 6, TanStack Query, Zustand       |
| Backend   | Node 20, Express 4, TypeScript, Zod validation, JWT, bcrypt               |
| Database  | PostgreSQL 16 via Prisma ORM                                              |
| Ops       | Docker, docker-compose, nginx (serves SPA + proxies `/api`), GitHub Actions CI |

---

## Project layout

```
airbnb-fullstack/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma          ← User, Listing, Booking, Review models
│   │   └── seed.ts                ← Seeds sample listings + host account
│   └── src/
│       ├── config/env.ts          ← Validated env (DATABASE_URL, JWT_SECRET …)
│       ├── lib/                   ← prisma client, errors, pricing, dates
│       ├── middleware/            ← auth (JWT), validate (Zod), error handler
│       └── modules/
│           ├── auth/              ← POST /register, POST /login, GET /me
│           ├── listings/          ← CRUD + reviews endpoints
│           └── bookings/          ← Create / list / cancel bookings
├── frontend/
│   └── src/
│       ├── components/            ← Layout, HotelCard, Gallery, DateRangePicker …
│       ├── context/               ← BookingContext (local), PrefsContext, UIContext
│       ├── lib/
│       │   ├── api.ts             ← Typed fetch wrapper (uses auth token automatically)
│       │   ├── listings.ts        ← API helpers + Hotel adapter for search & detail pages
│       │   ├── data.ts            ← 20-property mock dataset (fallback / homepage)
│       │   └── …                 ← dates, pricing, search, format …
│       ├── pages/                 ← HomePage, SearchResultsPage, HotelDetailPage,
│       │                            CheckoutPage, MyBookingsPage, AuthPage …
│       └── store/auth.ts          ← Zustand auth store (persisted to localStorage)
├── docker-compose.yml
├── nginx.conf
└── .github/workflows/ci.yml
```

---

## Quick start (Docker — recommended)

```bash
docker compose up --build
```

The app is available at **http://localhost:8080**.  
The API is also reachable directly at **http://localhost:4000/api/health**.

Run migrations and seed data **once** after the DB is up:

```bash
docker compose exec backend npx prisma migrate deploy
docker compose exec backend npx tsx prisma/seed.ts
```

Seed credentials: `host@stayly.dev` / `password123`

---

## Local development (without Docker)

### 1 · Database

```bash
docker compose up -d db          # start only Postgres
```

### 2 · Backend

```bash
cd backend
cp .env.example .env             # edit DATABASE_URL and JWT_SECRET

npm install
npx prisma migrate dev           # run migrations
npx tsx prisma/seed.ts           # seed sample data
npm run dev                      # starts on http://localhost:4000
```

### 3 · Frontend

```bash
cd frontend
npm install
npm run dev                      # starts on http://localhost:5173
```

The Vite dev server proxies `/api/*` to `http://localhost:4000` automatically
(configured in `vite.config.ts`), so the frontend talks to the real backend
with no extra configuration.

---

## Environment variables

### Backend — `backend/.env`

| Variable       | Required | Example                              | Notes                          |
|----------------|----------|--------------------------------------|--------------------------------|
| `DATABASE_URL` | ✓        | `postgresql://user:pw@localhost/stayly` | Prisma connection string    |
| `JWT_SECRET`   | ✓        | 32+ random characters                | Used to sign access tokens     |
| `PORT`         |          | `4000`                               | Defaults to 4000               |
| `NODE_ENV`     |          | `production`                         | Enables stricter CORS in prod  |
| `CORS_ORIGIN`  |          | `https://yourdomain.com`             | Defaults to `*` in development |

Copy `backend/.env.example` to get a pre-filled template.

### Frontend — `frontend/.env` (optional)

| Variable           | Default                 | Notes                                   |
|--------------------|-------------------------|-----------------------------------------|
| `VITE_API_URL`     | `/api` (proxied)        | Override for a remote backend URL       |
| `VITE_PROXY_TARGET`| `http://localhost:4000` | Vite dev-server proxy target            |

---

## API endpoints

All endpoints are under `/api`. JSON in, JSON out.  
Protected routes require `Authorization: Bearer <token>`.

### Auth

| Method | Path              | Auth | Description                     |
|--------|-------------------|------|---------------------------------|
| POST   | `/auth/register`  | –    | Create account → `{token, user}` |
| POST   | `/auth/login`     | –    | Sign in → `{token, user}`        |
| GET    | `/auth/me`        | ✓    | Current user profile             |

### Listings

| Method | Path                       | Auth  | Description                                   |
|--------|----------------------------|-------|-----------------------------------------------|
| GET    | `/listings`                | –     | Search listings (`city`, `guests`, `minPrice`, `maxPrice`, `page`, `limit`) |
| GET    | `/listings/:id`            | –     | Single listing + aggregated rating            |
| GET    | `/listings/:id/reviews`    | –     | Up to 50 reviews (newest first)               |
| POST   | `/listings`                | ✓     | Create a listing (host only)                  |
| PATCH  | `/listings/:id`            | ✓     | Update a listing                              |
| DELETE | `/listings/:id`            | ✓     | Delete a listing                              |
| POST   | `/listings/:id/reviews`    | ✓     | Leave a review (past guest)                   |

### Bookings

| Method | Path                    | Auth | Description                                       |
|--------|-------------------------|------|---------------------------------------------------|
| POST   | `/bookings`             | ✓    | Create booking (`listingId`, `checkIn`, `checkOut`, `guests`) |
| GET    | `/bookings`             | ✓    | Current user's bookings (with listing snapshot)   |
| POST   | `/bookings/:id/cancel`  | ✓    | Cancel a booking (refund logic in response)       |

---

## What is live vs mock data

The frontend works in two modes:

| Feature               | With backend running            | Backend unreachable          |
|-----------------------|---------------------------------|------------------------------|
| Search results        | Real listings from Postgres     | 20 built-in sample hotels    |
| Listing detail        | Real listing + DB reviews       | Sample hotel with mock data  |
| Checkout / booking    | Saved to Postgres (if signed in) | Saved to localStorage only  |
| My bookings           | DB bookings merged with local   | localStorage bookings only   |
| Auth (login/register) | Real JWT from backend           | Not available                |

The search and detail pages show a small **"(showing sample data)"** notice
when the backend is unreachable, so users always see the reason.

---

## Database schema (summary)

```
User       id · email · name · passwordHash · role (GUEST | HOST)
Listing    id · title · description · city · country · pricePerNightCents · maxGuests · imageUrl · hostId
Booking    id · listingId · guestId · checkIn · checkOut · guests · subtotalCents · serviceFeeCents · totalCents · status
Review     id · listingId · authorId · rating · comment · createdAt
```

Unique constraint on `(listingId, guestId)` for reviews prevents duplicate ratings.  
`SERIALIZABLE` transaction on booking creation prevents double-booking.

---

## Running tests

```bash
# Backend (Jest + Supertest)
cd backend && npm test

# Frontend (Vitest)
cd frontend && npm test
```

The GitHub Actions workflow (`.github/workflows/ci.yml`) runs both on every push and pull-request to `main`.

---

## Production build

```bash
# Frontend static bundle
cd frontend && npm run build      # outputs to frontend/dist/

# Backend compiled JS
cd backend && npm run build       # outputs to backend/dist/
```

nginx serves `frontend/dist/` and reverse-proxies `/api/*` to the backend
container. See `nginx.conf` for the full configuration.

---

## Seed account

After running `npx tsx prisma/seed.ts`:

- **Email** `host@stayly.dev`
- **Password** `password123`
- **Role** HOST (can create and edit listings)

Guest accounts can be created from the `/register` page inside the app.
