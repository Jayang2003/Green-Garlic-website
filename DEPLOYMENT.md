# Netlify deployment

## Frontend configuration

The React Router + Vite frontend lives in `frontend/`. The root `netlify.toml` configures:

- Base directory: `frontend`
- Build command: `npm ci && npm run build`
- Publish directory: `dist` (relative to `frontend`)
- Node.js: `22.12.0`, which meets the current Vite 8 requirement

`frontend/public/_redirects` rewrites client-side paths to `index.html`, so direct visits and browser refreshes work for `/menu`, `/book`, `/gallery`, `/visit`, `/privacy`, and `/admin`.

## Connect Netlify to GitHub

1. Push this project to a GitHub repository. This workspace currently has no `.git` repository, so create or select the repository you want to use before connecting Netlify.
2. In Netlify, choose **Add new site → Import an existing project**, select GitHub, and choose the repository.
3. Keep the repository root as the Netlify project directory. Let `netlify.toml` supply the frontend base, build, and publish settings.
4. Add the environment variables below in **Site configuration → Environment variables**.
5. Deploy the site. Netlify will show the public `*.netlify.app` URL when the deploy finishes.
6. Set `VITE_SITE_URL` and `PUBLIC_SITE_URL` to that exact HTTPS URL, then trigger another deploy to generate the canonical link and sitemap.

## Netlify environment variables

- `VITE_API_URL`: public base URL of the deployed FastAPI service, with no trailing slash. Required for live dish data, availability checks, bookings, and staff tools.
- `VITE_SITE_URL`: public HTTPS site URL. Used for canonical links.
- `PUBLIC_SITE_URL`: public HTTPS site URL. Used by the build script to generate `sitemap.xml` and `robots.txt`.
- `VITE_ORDER_URL`: optional online ordering URL. When empty, the home page shows the restaurant phone link.

Only put public URLs in `VITE_*` variables. Vite embeds these values in browser code. Never put database credentials, SMTP passwords, admin hashes, or signing keys in Netlify frontend variables.

## Backend and real bookings

Netlify hosts the static frontend; it does not run this FastAPI backend. Deploy `backend/` separately to a Python service and configure a persistent PostgreSQL database. The existing `backend/Dockerfile` can be used by a container host. Configure the backend with:

- `ENVIRONMENT=production`
- `DATABASE_URL` for PostgreSQL
- a unique random `SECRET_KEY`
- `ADMIN_USERNAME` and a generated `ADMIN_PASSWORD_HASH`
- `CORS_ORIGINS` set to the exact Netlify URL (and custom domain if used)
- `RESTAURANT_EMAIL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD`, `SMTP_FROM`, and `SMTP_USE_TLS`

The backend refuses production startup without a non-default secret and admin password hash. Its booking endpoint returns HTTP 503 and does not save a request until restaurant email and SMTP sender settings are configured. Verify SMTP delivery before accepting real booking requests. Keep backend secrets on the backend host only.

If `VITE_API_URL` is unset, the built site does not call localhost; API-backed features will be unavailable and show their existing error states. Set it to the live API origin before a production deploy.

## Build and deployment checks

Run locally from the repository root:

```powershell
cd frontend
npm ci
npm run build
```

The output is `frontend/dist/`. Check the deploy URL at `/`, `/menu?view=classic`, `/menu?view=photo`, `/book`, `/gallery`, and `/admin`. Submit a booking only after the deployed backend, database, CORS, and SMTP settings are configured.

The project currently has no Git repository or remote configured. Existing files and `.gitignore` are preserved; GitHub import requires creating or selecting the intended repository first.
