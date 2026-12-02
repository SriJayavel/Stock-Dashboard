# MARA Equities Research Terminal

MARA is a portfolio project for researching Indian and global markets. Browse benchmarks, screen assets, and work through an equity idea from the price chart to company disclosures.

[**Open the interactive demo**](https://mara-stock-terminal.vercel.app/?freeze=1#/markets) · [Engineering benchmarks](BENCHMARKS.md) · [Interface walkthrough](docs/design.md)

[![CI](https://github.com/SriJayavel/Stock-Dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/SriJayavel/Stock-Dashboard/actions/workflows/ci.yml)

![MARA Markets workspace showing global benchmark quotes, day ranges, and intraday sparklines](frontend/tests/visual.spec.js-snapshots/markets-dark-win32.png)

The public demo runs without an account or API keys. Market prices and histories are synthetic. The stock directory includes reference listings, and Research links to original company disclosures where available.

## Explore the demo

| Workspace | Try it |
| --- | --- |
| [Markets](https://mara-stock-terminal.vercel.app/?freeze=1#/markets) | Sort global benchmarks, then open a price's provenance to see how the figure was sourced. |
| [Discover](https://mara-stock-terminal.vercel.app/?freeze=1#/discover) | Find a listing in the 15,000+ stock directory, filter for quote and chart coverage, or export a category screen. |
| [Analyze](https://mara-stock-terminal.vercel.app/?freeze=1#/symbol/TCS.NS/chart) | Draw a price level, manage indicators, overlay a peer on a shared percentage scale, or export the chart. |
| [Compare](https://mara-stock-terminal.vercel.app/?freeze=1#/compare/benchmarks/nifty-sensex) | Compare NIFTY 50 and SENSEX across shared trading sessions and scrub the timeline. |
| [Research](https://mara-stock-terminal.vercel.app/?freeze=1#/research/TCS.NS/news) | Read attributed context, explore earnings, or run an EMA crossover or RSI mean-reversion scenario. |
| [Monitor](https://mara-stock-terminal.vercel.app/?freeze=1#/monitor) | Organize a watchlist and create browser-based price alerts. |

## Run locally

Use Node.js 22.12 or newer. CI and Docker use Node.js 24.

```bash
git clone https://github.com/SriJayavel/Stock-Dashboard.git
cd Stock-Dashboard/frontend
npm ci
npm run build:demo
npm run preview
```

Open the URL printed by Vite. Use **Ctrl+K** or **⌘K** to find TCS or AAPL. Press **?** for shortcuts. Add `?freeze=1` before the hash route to pause simulated prices for repeatable screenshots.

For local FastAPI development, separate frontend hosting, or Docker deployment, see the [deployment guide](docs/deployment.md).

## How it works

```mermaid
flowchart LR
    Client["Vite client and Canvas chart"] -.->|"Demo build"| Fixtures["Bundled synthetic data"]
    Client -->|"Provider-backed build"| API["FastAPI feature services"]
    API --> Cache["In-memory cache and optional Redis"]
    API --> Providers["Market data adapters"]
```

- **Deterministic demo.** The shipped build exercises the real browser workflows with local data. The browser suite checks that it makes zero live API calls.
- **Custom chart and analytics.** Canvas 2D renders candles, indicators, and drawings. The benchmark suite checks indicator agreement against an independent pandas reference and exercises cache and provider fallback behavior. [Benchmark results](BENCHMARKS.md)
- **Cache-only batch quotes.** The directory can look up cached provider quotes one page at a time in a live deployment. Cache misses stay pending and the full listing snapshot remains searchable. [Stock directory sources](docs/equity-directory.md)
- **Browser storage.** Watchlists, notes, and drawings persist locally. [Architecture decisions](docs/adr/)

## Verify changes

From the repository root, install the Python dependencies and run the backend tests.

```bash
python -m pip install -r backend/requirements.txt pytest pytest-asyncio
python -m pytest
```

Run the frontend checks against the built demo. Local Playwright runs use Google Chrome. CI installs Chromium.

```bash
cd frontend
npm ci
npm run lint
npm run typecheck
npm run test:unit
npm run build:demo
npm run test:demo
```

From the repository root, `python scripts/verify_frontend_secrets.py` scans the built frontend bundle. Use `npm run gen:demo` to regenerate the synthetic market snapshot and benchmark histories. `node scripts/gen-stock-candles.cjs --candles-only` regenerates the stock candles and corresponding quote fixtures.

## Data and license

MARA is a research and education project with no trade execution. [Data and compliance notes](docs/compliance.md)

The source code is available under the [MIT License](LICENSE). Third-party data and assets retain their own terms.
