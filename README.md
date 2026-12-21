# LostLink

LostLink is a lost and found web application for students at the International University of Sarajevo. Our goal is to help students recover belongings while keeping identifying details private until ownership can be verified.

**Course** — CS412 Web Application Development

## Phase 2

The home page shows the six most recent listings. Browse Items lets you search 12 fictional listings by title, filter by status, category and location, and sort by date. All filtering runs in the browser.

Report Item, Login and Register are placeholders. The only backend route is `GET /api/health`. SQLite is planned for a later phase.

## Project structure

- `frontend/src/components/` contains the navigation bar, item card and footer.
- `frontend/src/pages/` contains Home, Browse Items and the temporary page layout.
- `frontend/src/data/sampleItems.ts` holds the sample listings.
- `frontend/src/App.tsx` defines the routes and checks the API using fetch.
- `frontend/public/` contains the illustrations.
- `backend/server.js` starts the Express server.

## Run locally

Use Node.js 22.12 or later and npm. The project was tested with Node.js 26.10.0. Start in the repository root in each terminal.

**Terminal 1 — Express backend**

```sh
cd backend
npm ci
npm start
```

**Terminal 2 — React, TypeScript, Vite, Tailwind CSS and React Router**

```sh
cd frontend
npm ci
npm run dev
```

Open [LostLink](http://localhost:5174). If the port is busy, use the local URL printed by Vite. Keep both terminals open. After installation, you can skip `npm ci` until a lockfile changes.

## Check the setup

- Visit [the health endpoint](http://127.0.0.1:3001/api/health) directly and [through Vite](http://localhost:5174/api/health). Both should return `{"status":"ok"}`. The proxy is configured in `frontend/vite.config.ts`.
- In `frontend/`, run `npm run typecheck` to check TypeScript or `npm run build` to check types and create the production files in `dist/`.
