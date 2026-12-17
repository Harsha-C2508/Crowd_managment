# Crowd Management System

A real-time crowd analytics dashboard built for [Kloudspot](https://kloudspot.com). It connects to Kloudspot's analytics API and live WebSocket feed to give site operators a single-pane view of footfall, occupancy, dwell time, demographics, and individual entry/exit records across multiple physical locations.

## What it does

- **Overview dashboard** — KPI cards for footfall, average dwell time, and current occupancy, each with trend comparisons against the previous period. Time-series charts show occupancy and male/female demographics over the selected range.
- **Crowd Entries** — Paginated table of every entry/exit record, including person name, zone, dwell duration, and gender.
- **Real-time updates** — A WebSocket connection pushes `alert` and `live_occupancy` events from the server. The dashboard refreshes automatically when new data arrives (throttled to avoid flooding the API).
- **Multi-site support** — A site selector in the top nav lets you switch between locations (e.g. "Dubai Mall"). The selected site persists in session storage.
- **Flexible time ranges** — Today, yesterday, last 3 days, 1 week, 1 month, 3 months, 6 months, or 1 year.

## Tech stack

| Layer | Library |
|-------|---------|
| Framework | React 19 + TypeScript |
| Build | Vite 8 |
| UI components | Mantine 9 |
| Charts | Recharts 3 |
| Routing | React Router 7 |
| Real-time | Socket.IO Client |
| Date utilities | date-fns |

## Getting started

```bash
# Install dependencies
npm install

# Start the dev server (defaults to http://localhost:5173)
npm run dev

# Type-check and build for production
npm run build

# Preview the production build locally
npm run preview
```

The app expects a Kloudspot API backend at `https://hiring-dev.internal.kloudspot.com`. Authentication is handled via JWT — log in at `/login` and the token is stored in `localStorage`.

## Project structure

```
src/
├── pages/              Login, Overview, CrowdEntries
├── components/
│   ├── charts/         OccupancyChart, DemographicsChart
│   ├── dashboard/      KpiCards, AlertsFeed
│   ├── entries/        EntriesTable, Pagination
│   ├── layout/         Sidebar, TopNav, DashboardLayout, ProtectedRoute
│   └── common/         SiteSelector, ApiErrorBanner, OutlinedInput
├── services/
│   ├── api.ts          REST client (footfall, dwell, occupancy, demographics, entry-exit)
│   └── socket.ts       WebSocket connection (alert, live_occupancy events)
├── hooks/              useSites, useSiteContext, useTimeRange
├── context/            AuthContext (JWT auth provider)
├── types/              Shared TypeScript interfaces
├── utils/              Date formatting and range helpers
├── styles/             Component-level CSS
└── assets/             Logos, icons, sidebar background
```

## Available scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | Type-check with `tsc` then build with Vite |
| `npm run preview` | Serve the `dist/` folder locally |
| `npm run lint` | Run ESLint across the project |
