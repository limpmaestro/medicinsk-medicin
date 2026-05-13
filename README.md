# Medicinsk Medicin

Medical-grade e-commerce platform. Minimalist authority aesthetic; full scientific transparency on every product page (dosage, active compounds, PubMed citations, interaction warnings).

## Stack

| Layer    | Technology                              |
|----------|-----------------------------------------|
| Frontend | Next.js 14 (App Router), Tailwind CSS   |
| Backend  | FastAPI (Python 3.11), SQLAlchemy 2     |
| Database | PostgreSQL 16                           |
| Payments | Stripe Checkout (server-side sessions)  |

---

## Local Setup

### Prerequisites

- Node 20+, Python 3.11+, PostgreSQL 16 (or Docker)
- A Stripe account (test keys are fine)

### 1. Database

```bash
# With Docker (easiest)
docker run -d \
  -e POSTGRES_DB=medicinsk \
  -e POSTGRES_USER=medicinsk \
  -e POSTGRES_PASSWORD=medicinsk \
  -p 5432:5432 postgres:16-alpine

psql postgresql://medicinsk:medicinsk@localhost:5432/medicinsk -f schema.sql
```

### 2. Backend

```bash
cd backend
cp .env.example .env          # fill in STRIPE_SECRET_KEY
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

API docs: http://localhost:8000/api/docs

### 3. Frontend

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev                   # http://localhost:3000
```

### Full stack with Docker Compose

```bash
STRIPE_SECRET_KEY=sk_test_... docker compose up --build
```

---

## Railway Deployment

### Two services: `backend` and `frontend`

#### Backend service

1. Create a new Railway service, connect your repo, set **Root Directory** to `backend`.
2. Railway auto-detects the `Dockerfile`.
3. Add environment variables:
   ```
   DATABASE_URL   = <Railway PostgreSQL connection string>
   STRIPE_SECRET_KEY = sk_live_...
   FRONTEND_URL   = https://your-frontend.up.railway.app
   ```
4. After first deploy, run the schema migration once via Railway's shell or a one-off job:
   ```bash
   psql $DATABASE_URL -f schema.sql
   ```

#### Frontend service

1. Create a second Railway service, set **Root Directory** to `frontend`.
2. Add environment variables:
   ```
   NEXT_PUBLIC_API_URL = https://your-backend.up.railway.app
   ```
3. Deploy — Railway builds the Next.js Dockerfile automatically.

#### PostgreSQL

Add a Railway PostgreSQL plugin to the backend service. Copy the `DATABASE_URL` it generates into the backend environment variables.

---

## Key API Endpoints

| Method | Path                        | Description                        |
|--------|-----------------------------|------------------------------------|
| GET    | `/products`                 | All active products                |
| GET    | `/products/{slug}`          | Product detail with full relations |
| GET    | `/products/search?symptom=` | Filter by health_benefits symptom  |
| POST   | `/create-checkout-session`  | Create Stripe Checkout session     |
| GET    | `/health`                   | Health check                       |

---

## Stripe Webhook (production)

For inventory updates after payment, add a webhook endpoint and verify `payment_intent.succeeded` events. Currently not implemented in MVP — add a `POST /webhook` route in `backend/routers/`.
