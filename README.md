# TixHub

TixHub is a frontend-only university prototype for a general live-event ticket marketplace. It supports sports, concerts, festivals, theatre, comedy and other live events through local prototype data.

It does not implement backend services, real authentication, real payment processing, escrow, banking, ticket transfer, email delivery or live support.

## Tech Stack

| Area | Tool |
| --- | --- |
| UI | React 19 |
| Build | Vite 8 |
| Styling | Tailwind CSS 4 |
| Icons | Lucide React |
| Motion | Framer Motion |
| Lint | Oxlint |

## Setup

```bash
npm ci
npm run dev
npm run build
npm run lint
```

No environment variables are required. `.env.example` is included only to document that absence.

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

## Prototype Persistence

Prototype sessions, checkout selections, purchases, listings and sell drafts are stored in `localStorage` through `src/storage/prototypeStorage.js`. Existing key names are preserved for compatibility with previously created prototype records.

## Repository Hygiene

Generated build output, dependency folders, macOS metadata and QA screenshots are ignored. Keep verification screenshots outside the repository or attach them through the task/reporting channel.

## Prototype Limitations

- No backend API or database
- No real authentication or password recovery
- No real payment processing
- No escrow, wallet, IBAN or banking logic
- No real ticket transfer or QR/barcode delivery
- No live notifications or live support service
- Prototype imagery and records are for demonstration only
