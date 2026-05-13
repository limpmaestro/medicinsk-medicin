# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Architecture

Two independent services that deploy separately on Railway:

- `backend/` — FastAPI (Python 3.11). Entry point: `main.py`. Routers live in `routers/`. SQLAlchemy models in `models.py`, Pydantic schemas in `schemas.py`, DB session in `database.py`.
- `frontend/` — Next.js 14 App Router. Server components fetch from the API at build/request time. Client components (cart, search, add-to-cart) are marked `"use client"`. Global cart state lives in `components/CartContext.tsx` (React context + useReducer).

The database schema is in `schema.sql` (root). It must be applied manually after provisioning PostgreSQL — it is not auto-migrated on startup.

## Commands

### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev        # dev server on :3000
npm run build      # production build
npm run lint       # ESLint
```

### Full stack

```bash
STRIPE_SECRET_KEY=sk_test_... docker compose up --build
```

### Apply schema (first time)

```bash
psql $DATABASE_URL -f schema.sql
```

## Environment Variables

**Backend** (see `backend/.env.example`):
- `DATABASE_URL` — PostgreSQL connection string
- `STRIPE_SECRET_KEY` — Stripe secret key
- `FRONTEND_URL` — used for CORS allow-origin

**Frontend** (see `frontend/.env.local.example`):
- `NEXT_PUBLIC_API_URL` — base URL of the backend (no trailing slash)

## Database Schema

5 tables, all using UUID PKs (`gen_random_uuid()`):

- `products` — core product table; `potency_percentage` is a `NUMERIC(5,2)` percentage, `stock_count` is an integer
- `active_compounds` → FK to products
- `health_benefits` → FK to products; `evidence_level` is a Postgres ENUM: `Clinical | Traditional | Emerging`
- `interaction_warnings` → FK to products; `severity` ENUM: `Low | Moderate | High`
- `scientific_sources` → FK to products; stores `pubmed_id` and `doi` for linking to PubMed

## Design System

Tailwind custom tokens (in `tailwind.config.ts`):
- `cream` (#F9F8F6) — page background
- `ink` (#1A1A1A) — primary text
- `gold` (#C5A059) — accents, CTAs
- `muted` (#6B6B6B) — secondary text
- `border` (#E4E1DB) — borders/dividers

Typography: `font-serif` = Playfair Display, `font-sans` = Inter (loaded via Google Fonts in `globals.css`).

Reusable CSS classes defined in `globals.css` `@layer components`: `btn-gold`, `btn-outline`, `evidence-badge`, `evidence-Clinical/Traditional/Emerging`, `product-card`, `section-rule`.

## Stripe Integration

Checkout sessions are created server-side in `backend/routers/checkout.py`. Line items are built dynamically from the DB price (not a Stripe Price ID) unless `stripe_price_id` is populated on the product. Payments are Nordics-only (`SE, NO, DK, FI`). No webhook handler exists yet — add `POST /webhook` in `routers/` for post-payment inventory management.
