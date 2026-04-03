# AI Trading Intelligence Platform

A runnable full-stack trading intelligence web app with **zero external package dependencies**. It ships as a single Node.js server that exposes JSON APIs and serves a dark Signal Terminal-style frontend with crypto, NSE stocks, and AI chat tabs.

## What it includes

- Real-time-style trading dashboard with market overview, top movers, trade signals, and macro sentiment.
- Technical indicator-driven signal terminal UI (RSI, MACD, Bollinger, ATR-based targets), watchlists, candlestick visuals, and tabbed crypto/NSE/chat workflow.
- Strict AI-assisted signal engine that only emits trades when trend, technicals, and news align; otherwise it returns `NO TRADE`.
- Scalping and swing modes, risk management, trade saving, journal notes, login/signup demo flow, and dark mode toggle.
- Crypto market prices and 5-minute candles are pulled from Crypto.com Exchange public APIs with automatic fallback to built-in mock data if network access fails.

## Run locally

```bash
node --version
npm start
```

The app runs at:

- Frontend: `http://localhost:4000`
- API: `http://localhost:4000/api/dashboard`

## Scripts

- `npm start` — start the production server.
- `npm run dev` — start the server in watch mode.
- `npm test` — run the built-in Node.js test suite.

## API Endpoints

- `GET /api/health`
- `GET /api/dashboard?mode=scalp|swing`
- `POST /api/auth/login`
- `POST /api/auth/signup`
- `POST /api/trades`
- `POST /api/journal`

## Notes

- This app is intentionally **analysis-only**. It does not place trades.
- Data is deterministic and stored in memory for demo usability.
- The server attempts live Crypto.com market data first, then falls back to deterministic mock data if Crypto.com is unreachable in your environment.
