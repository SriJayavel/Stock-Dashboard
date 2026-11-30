# Run and deploy MARA

## Public portfolio demo

Import the repository in Vercel with the project root set to the repository root and Node.js 24 selected. [vercel.json](../vercel.json) runs `npm ci --prefix frontend`, builds with `npm --prefix frontend run build:demo`, and serves `frontend/dist`. The demo needs no backend, account service, or provider credentials.

## Provider-backed development

Use Python 3.11 or newer. From the repository root, preferably in a virtual environment, run:

```bash
python -m pip install -r backend/requirements.txt
python -m uvicorn backend.main:app --port 8080
```

In a second terminal:

```bash
cd frontend
npm ci
npm run dev
```

Open the URL printed by Vite. Its development proxy forwards API and WebSocket requests to port 8080. FastAPI exposes its schema at [localhost:8080/docs](http://localhost:8080/docs). Provider-backed features require network access to the configured providers.

## Provider-backed hosting

The [Dockerfile](../Dockerfile) builds the live frontend and serves it through FastAPI. For separate hosts, use `npm run build:live` from `frontend` and configure the frontend with the backend origin.

| Setting | Where to set it |
| --- | --- |
| `VITE_API_BASE_URL` | Frontend build environment for a separately hosted backend. |
| `CORS_ORIGINS` | Backend environment. Add the frontend origin using a comma-separated list or a JSON array. |
| `SUPABASE_URL`, `SUPABASE_KEY` | Backend identity verification. Required in production. |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Frontend build environment for sign-in. Use the public project URL and public browser key. |
| `SUPABASE_SERVICE_KEY` | Backend environment when administrative operations need a service-role key. |
| `INTERNAL_REFRESH_SECRET` | Backend environment and GitHub Actions. Set a strong matching value for scheduled cache refreshes. |
| `REDIS_URL` | Optional backend shared cache. Without Redis each process uses its own in-memory cache. |
| `MARKETAUX_API_TOKEN` | Optional backend token for attributed headlines in Research → News. |

Frontend `VITE_*` values are included in the client bundle. Keep provider tokens, Redis credentials, service-role keys, and refresh secrets in backend configuration.

The optional [cache warmer](../.github/workflows/warm-cache.yml) calls the protected backend refresh endpoint. See the [Supabase account setup guide](supabase-account-setup.md) for account configuration, the health check migration, and workflow secrets. Review the [data and compliance notes](compliance.md) before making provider-backed data available publicly.
