# AI Trading Intelligence Platform

A full-stack trading intelligence workspace with a React + Tailwind dashboard and an Express + MongoDB-ready API. The platform focuses on discretionary, AI-assisted trade analysis rather than trade execution.

## Highlights

- Dark-first trading dashboard with TradingView widget, top movers, signal cards, geopolitical context, and risk management.
- Strict signal generation engine that returns `NO TRADE` when higher timeframe trend, technical setup, and sentiment do not align.
- Scalping and swing modes, journal tracking, saved trades, login/signup forms, loading skeletons, refresh controls, and robust API fallbacks.
- MongoDB-ready models with graceful in-memory fallback so the project runs even without an active database.

## Tech Stack

- Frontend: React, Vite, Tailwind CSS
- Backend: Node.js, Express
- Data layer: MongoDB / Mongoose with in-memory fallback
- External integrations: Binance, News API, TradingView widget with mock fallback support

## Quick Start

```bash
npm install
npm run dev
```

Frontend: `http://localhost:5173`
Backend: `http://localhost:4000`

## Environment Variables

Create a root `.env` or per-workspace env files if you want to wire real services.

### Backend

- `PORT=4000`
- `MONGODB_URI=mongodb://127.0.0.1:27017/ai-trading`
- `BINANCE_API_URL=https://api.binance.com/api/v3`
- `NEWS_API_URL=https://newsapi.org/v2/top-headlines`
- `NEWS_API_KEY=your_key`
- `CLIENT_ORIGIN=http://localhost:5173`

If these variables are omitted, the app still works with deterministic mock data.

## Available Scripts

- `npm run dev` — run frontend and backend concurrently.
- `npm run build` — build the frontend and perform a backend syntax check build step.
- `npm run lint` — lint both workspaces.
- `npm run test` — run backend and frontend tests.

## Deployment Notes

- Deploy the backend as a standard Node service.
- Deploy the frontend as static assets after `npm run build --workspace frontend`.
- Point `VITE_API_BASE_URL` to your backend deployment URL.
