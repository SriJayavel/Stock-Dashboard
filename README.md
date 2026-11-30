# MARA · Equities research terminal

MARA is a browser-based workspace for researching Indian and global equities, comparing benchmarks, and analyzing price history with a custom Canvas chart.

[Open the hosted demo](https://mara-stock-terminal.vercel.app/) · [Engineering benchmarks](BENCHMARKS.md)

![MARA Markets showing synthetic benchmark quotes, day ranges, and intraday sparklines](docs/assets/mara-markets.png)

[Interface design and Markets before-and-after](docs/design.md) · [Workspace screenshots](frontend/tests/visual.spec.js-snapshots/) · [Demo GIF](docs/assets/mara-demo.gif)

[![CI](https://github.com/SriJayavel/Stock-Dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/SriJayavel/Stock-Dashboard/actions/workflows/ci.yml)

## What you can do

| Workspace | Workflow |
| --- | --- |
| Markets | Browse benchmarks, sectors, and the international stock directory. Open a quote's provenance to see its source and timestamp. |
| Discover | Build screening rules, sort the results, and export matching rows. |
| Analyze | Inspect candles and volume, add technical studies and drawings, and export the chart. |
| Compare | Align benchmark histories on common trading sessions and scrub the shared timeline. |
| Research | Review company fundamentals, earnings, and news context. Keep per-symbol notes and test EMA crossover or RSI mean-reversion strategies on historical candles. |
| Monitor | Maintain a watchlist and create browser-based price alerts. |

## Run the demo

Use Git and Node.js 22.12 or newer with npm. CI and Docker use Node.js 24. The demo works without accounts, API keys, or a backend once the frontend is built.

```bash
git clone https://github.com/SriJayavel/Stock-Dashboard.git
cd Stock-Dashboard/frontend
npm ci
npm run build:demo
npm run preview
```

Open the URL printed by Vite. From Markets, press **Ctrl+K** or **⌘K** to find TCS or AAPL. Press **?** for the keyboard shortcuts. Add `?freeze=1` before the hash route to freeze simulated prices.

The stock directory includes reference listings. Covered demo symbols have synthetic quotes and histories. Other directory entries show **Listing only**. The source files and snapshot coverage are documented in the [stock directory guide](docs/equity-directory.md).

## Architecture

```mermaid
flowchart LR
    Client["MARA browser client"] --> API["FastAPI"]
    API --> Service["Feature service"]
    Service --> L1["L1 · in-memory TTL cache"]
    Service -->|"optional shared cache"| L2["L2 · Upstash Redis"]
    Service -->|"provider reads and refreshes"| Adapter["Market data adapter"]
    Adapter --> Providers["NSE and yfinance"]
    Client -.->|"demo build"| Fixtures["Bundled synthetic fixtures"]
```

The architecture decision records explain the [domain and adapter boundaries](docs/adr/0001-hexagonal-architecture.md), [cache lookup and refresh](docs/adr/0002-two-tier-hybrid-cache.md), [research methodology](docs/adr/0003-epistemological-contract-no-speculation.md), and [browser storage](docs/adr/0004-client-side-only-user-storage.md).

| Layer | Technology | Why |
| --- | --- | --- |
| Client | Vanilla JavaScript and Vite | Static, no-backend demo and direct DOM updates |
| Charting | Canvas 2D, JavaScript indicators and backtester | Custom price rendering and auditable calculations |
| API | FastAPI and Python | Typed service boundaries and provider adapters |
| Cache | TTLCache and Upstash Redis | Fast local reads with a shared second tier |
| Verification | pytest, Node test runner, Playwright | Contracts, deterministic series, and browser workflows |

The benchmark suite covers an in-process cache workload, indicator agreement with an independent pandas reference, and provider fallback under injected failures. Run `npm run benchmark` from the repository root after installing `backend/requirements.txt`. See [BENCHMARKS.md](BENCHMARKS.md) for measured results and methodology.

## Run the full stack

Use Python 3.11 or newer. From the repository root, preferably in a virtual environment:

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

Open the URL printed by Vite. The development server proxies API and WebSocket requests to the local backend on port 8080. FastAPI exposes its schema at [localhost:8080/docs](http://localhost:8080/docs). Provider-backed features need network access to the upstream data services. The batch quote endpoint returns cached values and marks cache misses as pending.

### Deployment configuration

| Setting | Where to set it |
| --- | --- |
| `VITE_API_BASE_URL` | Frontend build environment when hosting a live frontend separately. Run `npm run build:live`. |
| `CORS_ORIGINS` | Backend environment. Allow the separately hosted frontend origin using a comma-separated list or JSON array. |
| `SUPABASE_URL`, `SUPABASE_KEY` | Backend environment for account verification. Required with `ENVIRONMENT=production`. |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Frontend build environment when enabling account sign-in. Use the public project URL and browser key. |
| `SUPABASE_SERVICE_KEY` | Backend environment for administrative operations when needed. |
| `INTERNAL_REFRESH_SECRET` | Backend environment. Set a strong secret in production and use the same value in the scheduled cache warmer. |
| `REDIS_URL` | Optional backend environment setting for shared cache storage. Without it, each process uses its in-memory cache. |
| `MARKETAUX_API_TOKEN` | Optional backend environment setting for live headlines in **Research → News**. |

The [Dockerfile](Dockerfile) builds the provider-backed frontend and serves it with FastAPI. For a static demo deployment on Vercel, select Node.js 24 and use the included [Vercel configuration](vercel.json). Frontend `VITE_*` values are embedded in the client bundle. Keep provider tokens, Redis credentials, service-role keys, and the refresh secret in the backend environment.

The optional cache warmer calls the protected refresh endpoint. Its GitHub Actions configuration uses `BACKEND_API_URL`, `INTERNAL_REFRESH_SECRET`, `SUPABASE_URL`, and `SUPABASE_KEY` repository secrets. The optional account deployment and its database health check are described in the [Supabase account setup guide](docs/supabase-account-setup.md).

## Development

| Path | Purpose |
| --- | --- |
| [`backend/`](backend/) | FastAPI routes, domain contracts, provider adapters, and Python tests |
| [`frontend/`](frontend/) | Vite app, Canvas chart, browser tests, and bundled demo fixtures |
| [`scripts/`](scripts/) | Fixture generators and frontend secret scanning |
| [`benchmarks/`](benchmarks/) | Reproducible cache, indicator, and failover checks |
| [`docs/`](docs/) | Architecture decisions, screenshots, and compliance notes |

From the repo root, run the backend suite. Pytest reads its settings from [`pyproject.toml`](pyproject.toml).

```bash
python -m pip install -r backend/requirements.txt pytest pytest-asyncio
python -m pytest
```

Run the frontend checks against the built demo. Local Playwright runs use installed Google Chrome. CI installs Chromium.

```bash
cd frontend
npm ci
npm run lint
npm run typecheck
npm run test:unit
npm run build:demo
npm run test:demo
```

From the repository root, run `python scripts/verify_frontend_secrets.py` to scan the built bundle for backend secrets.

From the repo root, use `npm run gen:demo` to regenerate the seeded market snapshot and benchmark histories. Use `node scripts/gen-stock-candles.cjs --candles-only` to regenerate the stock candles and their matching quote fixtures.

## Data and compliance

The public demo uses synthetic market data for research and education and cannot place trades.

See the [data and compliance note](docs/compliance.md) for provider terms and research output considerations.

## License

MARA's source code is available under the [MIT License](LICENSE). Third-party data and assets keep their own terms.
