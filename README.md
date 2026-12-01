# TixHub

**A secure ticket resale marketplace for sports and entertainment events in Saudi Arabia.**
Final Year Project, Bachelor of Software Engineering (Hons), City University Malaysia (2026).

Fans often resell tickets in WhatsApp groups and on social media, with no way to check the seller and no fair-price guidance.
TixHub puts resale in one place and adds three things buyers and sellers were missing:

- **Seller Trust Score (0–100)**: built from ratings (50%), delivery rate (30%) and experience (20%), shown on every listing.
- **Demand indicator**: every event shows Low, Medium or High demand from sales in the last 7 days.
- **Smart price suggestion**: a suggested price and range from market data, with a cap of 30% above face value.

Plus: one account to buy and sell, checkout with a clear 6% fee, a ticket can only be sold once (database transactions),
"Confirm received" tracking, verified reviews, an in-app inbox, and a mobile-first layout.

| Home | Event and sellers | Sell with price suggestion |
| --- | --- | --- |
| ![Home](documentation/screenshots/fig_01_homepage_1440.png) | ![Event detail](documentation/screenshots/fig_05_event_detail_1440.png) | ![Sell](documentation/screenshots/fig_09_sell_stepper_1440.png) |
| **My Tickets** | **Seller profile** | **Mobile** |
| ![My Tickets](documentation/screenshots/fig_08_my_tickets_1440.png) | ![Seller profile](documentation/screenshots/fig_13_seller_profile_1440.png) | ![Mobile](documentation/screenshots/fig_02_homepage_390.png) |

**Testing:** 25/25 automated API tests, 23/23 integration checks, 40/40 data-validation cases, user acceptance rating 4.75/5.

Real payment processing, escrow and real ticket transfer are out of scope: checkout accepts a test card.

## Tech Stack

| Layer | Tool |
| --- | --- |
| Frontend | React 19, Vite 8, Tailwind CSS 4, Framer Motion, Lucide icons |
| Backend | Node.js, Express 4, JWT authentication, bcrypt password hashing, Multer uploads |
| Database | PostgreSQL via Sequelize ORM (migrations + seed) |

## Quick setup (one click)

Install **Node.js** and **PostgreSQL** first, then double-click:

- macOS: `setup-mac.command` (if macOS blocks it: right-click → Open)
- Windows: `setup-windows.bat`

It creates the database, installs everything, loads the demo data and opens the website.
After the first setup, start it again with the two `npm run dev` commands below.

## How to run (2 terminals)

You need **Node.js 20+** and **PostgreSQL 14+** (pgAdmin is fine).

**1. Create the database** (pgAdmin > Query Tool, or `psql`):

```sql
CREATE USER tixhub WITH PASSWORD 'tixhub123' CREATEDB;
CREATE DATABASE tixhub OWNER tixhub;
```

**2. Start the backend** (terminal 1):

```bash
cd server
cp .env.example .env        # Windows: copy .env.example .env
npm install
npm run db:migrate          # creates the 6 tables
npm run db:seed             # loads events, sellers, listings and demo accounts
npm run dev                 # API on http://localhost:5000/api
```

**3. Start the frontend** (terminal 2, project root):

```bash
npm install
npm run dev                 # open http://localhost:5173
```

Vite forwards every `/api` request to the backend, so no extra settings are needed.

**Demo accounts** (password `Password123`):

| Email | Use it to show |
| --- | --- |
| `buyer@tixhub.test` | My Tickets, "Confirm received", "Rate seller" |
| `demo@tixhub.test` | Seller with live listings (My Listings, withdraw) |
| `alya.rahman@tixhub.test` | High-trust seller (Trust Score 99) |

Or register a new account: every account can buy and sell.

**Show the connection works (in the VS Code terminal):**

- `npm run db:check` (inside `server/`) prints "Connected to PostgreSQL", the database name and the row count of every table.
- `npm test` (inside `server/`) runs 9 API tests against the database.
- `server/requests.http`: install the VS Code extension **REST Client**, start the API, then click **Send Request** on any request.

**Useful commands** (inside `server/`): `npm run db:reset` (rebuild and reseed), `npm test` (API tests, run on a fresh seed).

**Using Supabase instead of local PostgreSQL:** paste the Supabase connection string into `DATABASE_URL` in `server/.env` and set `DATABASE_SSL=true`. Nothing else changes.

See `docs/BACKEND_INTEGRATION.md` for the API endpoints, the Trust Score, demand and price formulas, and the test results.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Homepage |
| `/events` | Event marketplace |
| `/events/:id` | Event details and ticket selection |
| `/matches` | Legacy marketplace alias |
| `/matches/:id` | Legacy event-detail alias |
| `/sell` | Seller listing workflow |
| `/checkout/:id` | Prototype checkout |
| `/my-tickets` | Buyer tickets |
| `/dashboard` | Selling dashboard and listings |
| `/profile` | My Profile |
| `/settings` | Settings |
| `/review` | Rate Experience |
| `/support` | Help & Support |
| `/login` | Login prototype |
| `/register` | Register prototype |
| `/forgot-password` | Password-recovery prototype |

Unknown routes show a restrained Not Found page.

## Project Structure

```text
src/
├── app/                 Routes and navigation labels
├── components/common/   Shared header and Not Found UI
├── data/                Prototype events, listings and seating data
├── features/
│   ├── account/         Profile, settings and selling dashboard
│   ├── auth/            Login, register and forgot-password UI
│   ├── checkout/        Checkout and confirmation
│   ├── events/          Marketplace and event details
│   ├── home/            Homepage
│   ├── selling/         Sell workflow
│   ├── support/         Help/support and review pages
│   └── tickets/         My Tickets route entry
├── storage/             localStorage key registry and safe wrappers
├── utils/               Ticket-location formatting helpers
├── index.css            Tailwind import and global tokens
└── main.jsx             React entry
```

See `docs/ARCHITECTURE.md` for route, storage and scroll-behavior notes.

## Data and Persistence

Users, events, listings, orders, reviews and seller profiles are stored in PostgreSQL and read through the API (`src/api/client.js`).
At start-up `src/api/catalog.js` loads events and sellers from the API into the shared data arrays used by the pages.
If the API cannot be reached, the bundled prototype data in `src/data/` is shown instead so the UI still opens.
`localStorage` now only holds the login token, the checkout selection, sell drafts and UI preferences.

## Limitations

- Payment is simulated (test card), with no real gateway or escrow
- Ticket transfer is confirmed by the buyer or seller clicking "Confirm received", not by a ticketing provider
- Ticket files are checked for type and size only; their authenticity is not verified
- Profile and Settings pages still use local prototype data
- No live notifications, email or live support
