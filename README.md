# The Green Garlic website

React + Vite frontend and FastAPI booking/admin backend for The Green Garlic. The frontend has Home, Menu, Gallery, Book a Table, Visit & Contact, Privacy, Staff Admin, and 404 pages. All 44 supplied menu names and prices are in `frontend/src/data.js`; the API seeds the same entries into its database on first startup.

## Local setup

Use two PowerShell terminals from this folder.

### Backend terminal

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Generate an Argon2 admin password hash with `.venv\Scripts\python.exe create_admin_hash.py`. Paste its output into `ADMIN_PASSWORD_HASH` in `backend/.env`, then run:

```powershell
uvicorn main:app --reload --port 8000
```

### Frontend terminal

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

The frontend defaults to `http://localhost:8000`. It serves responsive WebP dish photos generated from each numbered `_1` file in `/dish_images`. Numbers 10, 12, 31, and 34 have no source photo and use branded placeholders.

## Booking and staff API

- `GET /api/availability?day=YYYY-MM-DD&slot=HH:MM`
- `POST /api/bookings` with `day`, `slot`, `guests`, optional `table_no`, `name`, `phone`, and `note`
- `POST /api/admin/login` returns an 8-hour bearer token
- `GET /api/admin/bookings`, `PATCH /api/admin/bookings/{id}?booking_status=confirmed|cancelled`
- `GET /api/admin/dishes`, `PUT /api/admin/dishes/{number}`
- Legacy staff list `GET /api/bookings` accepts `X-Admin-Key` when `ADMIN_KEY` is configured

Bookings validate India local time, rate limit requests, reject a honeypot field, and use a partial unique database index to prevent active table double bookings. Cancelling a booking releases its table. SQLite is the local default. Set `DATABASE_URL` to a PostgreSQL URL in production; `postgres://` and `postgresql://` URLs are normalized for psycopg 3.

Email alerts require `RESTAURANT_EMAIL`, `SMTP_HOST`, and the SMTP sender settings in `backend/.env`. If these required values are absent, the API returns an error with the restaurant phone and does not save a request. If a configured SMTP server fails after a request is saved, the admin sees the failed email state and can retry. Do not launch until email is configured and verified.

## Admin

Open `/admin` and use the username and password configured in `backend/.env`. No admin password or secret is bundled in the frontend. Production startup refuses to run with the development signing key or an unset password hash. The admin can search/filter bookings, confirm/cancel them, and edit dish name, price, image path, and visibility.

## SEO and deployment

The React + Vite frontend is configured for Netlify in the root `netlify.toml`. Netlify builds from `frontend/` with `npm ci && npm run build` and publishes `frontend/dist/`. The existing `frontend/public/_redirects` file supports React Router deep links and page refreshes.

Set `VITE_API_URL` to the deployed FastAPI origin, `VITE_SITE_URL` and `PUBLIC_SITE_URL` to the public HTTPS frontend origin, and optionally `VITE_ORDER_URL` for ordering. `VITE_*` variables are public browser configuration; do not place backend secrets there. Netlify only hosts the frontend. For real bookings, deploy `backend/` separately with PostgreSQL, a production secret, admin credentials, exact CORS origins, and working SMTP settings. See [DEPLOYMENT.md](DEPLOYMENT.md) for setup details.

## Items still needed from the restaurant

- Restaurant email address and SMTP provider credentials for booking alerts
- Final domain for canonical URLs and sitemap
- Photos for dish numbers 10, 12, 31, and 34
- Delivery URL, if the At Home link should be shown
- Confirmation of the supplied hours and phone number
