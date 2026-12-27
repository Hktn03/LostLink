# LostLink

LostLink is a lost and found web application for students at the International University of Sarajevo. Our goal is to help students recover belongings while keeping identifying details private until ownership can be verified.

**Course** — CS412 Web Application Development

## The problem

Losing a student ID, keys or a laptop costs students time, money and stress. Notices about lost items are easy to miss in group chats, and a public description lets anyone say "that's mine".

LostLink supports the campus community by giving these notices one place:

- **Honest returns.** A found item is handed over only after the claimant answers a question set by the finder.
- **Privacy.** Names and emails stay hidden until a claim is accepted.
- **Less waste.** Items that go back to their owners don't need to be replaced.

## Features

Home shows up to six recent open listings from `GET /api/items`. Browse Items searches the same data by title, filters by status, category and campus location, and sorts by date in the browser.

Register with an `@student.ius.edu.ba` address. The app checks the address format and domain but does not verify mailbox ownership. Sessions last up to 24 hours and use an HttpOnly cookie. Logout invalidates the session.

- Use Report Item to post a listing. Open My Items to edit an open listing, review claims or delete a listing. Deleting a listing also deletes its claims.
- For a found item, ask a question only its owner can answer. For a lost item, a finder can send a private message. Each student can submit one claim per listing.
- The poster reviews the answer in Item Details. Accepting a claim puts other pending claims on hold, removes the listing from Browse and shares names and emails between the two participants.
- If the wrong person was accepted or the handover never happens, the poster can select Cancel Claim. The listing opens again and claims on hold can be reviewed. Rejected and canceled claims stay rejected. A claim cannot be canceled after the claimant has confirmed the return.
- Arrange a safe handover in a public campus area. Both people open the listing from My Items or My Claims and select Confirm Return after the exchange. The first confirmation leaves it waiting for return. The second marks it returned and rejects the claims on hold. My Items, My Claims and item pages check for changes every five seconds. Refresh Home or Browse to see new listings.
- The number next to My Items shows what is waiting for you: new claims on your listings, an accepted claim, or a return to confirm. It updates every five seconds. LostLink does not send emails or notify you when a claim is rejected.

## API

| Method and path | Purpose | Access |
| --- | --- | --- |
| `GET /api/health` | Check the server | Everyone |
| `POST /api/auth/register` | Create an account and session | Everyone |
| `POST /api/auth/login` | Start a session | Everyone |
| `POST /api/auth/logout` | End the current session | Everyone |
| `GET /api/auth/me`, `GET /api/users/me` | Current user | Signed in |
| `GET /api/items` | List open items | Everyone |
| `GET /api/items/:id` | Item details | Everyone |
| `POST /api/items` | Post an item | Signed in |
| `PUT /api/items/:id` | Edit an open item | Poster |
| `DELETE /api/items/:id` | Delete an open or returned item | Poster |
| `POST /api/items/:id/return` | Confirm the return once per person | Poster and accepted claimant |
| `POST /api/items/:id/cancel` | Cancel the accepted claim and reopen the item | Poster |
| `GET /api/items/:id/claims` | List received claims | Poster |
| `POST /api/items/:id/claims` | Send a claim | Signed in, not the poster |
| `PATCH /api/claims/:id` | Accept or reject a claim | Poster |
| `GET /api/my/items` | My items | Signed in |
| `GET /api/my/claims` | My claims | Signed in |
| `GET /api/my/notifications` | Count what is waiting for me | Signed in |

## Project structure

- `frontend/src/App.tsx` defines public and protected routes. Pages and shared components live in `pages/` and `components/`.
- `frontend/src/context/AuthContext.tsx` tracks the current user. `NotificationsContext.tsx` keeps the menu count up to date. `api.ts` sends requests through the Vite proxy and `useOpenItems.ts` loads listings for Home and Browse. `usePolling.ts` repeats a request every five seconds.
- `backend/server.js` starts Express. `middleware/requireAuth.js` reads sessions and restricts private routes. `routes/` contains the authentication, user, item, claim and notification endpoints.
- `backend/database/database.js` opens the shared SQLite database and creates users and sessions. `backend/itemTables.js` adds items, claims and return confirmations.

## Run locally

Use Node.js 22.13 or later and npm. The project was tested with Node.js 26.10.0. Start in the repository root in each terminal.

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
npm run dev -- --strictPort
```

Open [LostLink](http://localhost:5174). Keep both terminals open. After installation, you can skip `npm ci` until a lockfile changes.

The backend uses Node's built-in `node:sqlite`. On first start it creates `backend/database/lostlink.sqlite` with no sample accounts or listings. Existing records are kept. For a separate demo, set `LOSTLINK_DB` to a new SQLite file before starting the backend. Do not point it at the old demo database. Keep databases and session cookies out of Git.

## Check the setup

- Visit [the health endpoint](http://127.0.0.1:3001/api/health) directly and [through Vite](http://localhost:5174/api/health). Both should return `{"status":"ok"}`. The proxy is configured in `frontend/vite.config.ts`.
- In `frontend/`, run `npm run typecheck` to check TypeScript or `npm run build` to check types and create the production files in `dist/`.
- In `backend/`, run `npm test`. It starts a separate server on an available port and uses in-memory SQLite to test accounts, permissions, private claims, canceled claims and both return confirmations.
- For a browser demo, use two separate browser profiles and fictional accounts. Post an item in one, find and claim it in the other, then review the claim and confirm the handover from both profiles.
