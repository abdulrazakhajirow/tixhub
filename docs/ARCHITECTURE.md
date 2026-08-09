# Green Ticket Hub Architecture

Green Ticket Hub is a frontend-only university prototype. It has no backend API, database, real authentication, real payment processing, escrow, ticket transfer, wallet, or live support service.

## Source Boundaries

```text
src/
├── app/                 Route and navigation configuration
├── components/common/   Shared shell components used across features
├── data/                Prototype event, listing and seating data
├── features/
│   ├── account/         Profile, settings and selling dashboard
│   ├── auth/            Login, register and password-recovery prototype UI
│   ├── checkout/        Checkout and prototype confirmation
│   ├── events/          Marketplace and event details
│   ├── home/            Homepage
│   ├── selling/         Sell workflow
│   ├── support/         Help/support and rate-experience routes
│   └── tickets/         My Tickets route entry
├── storage/             Local persistence keys and safe localStorage wrappers
├── utils/               Formatting and category-aware ticket location helpers
└── main.jsx             React entry point
```

## Routing

Routing is handled by the app shell in `src/App.jsx`, with route recognition and path generation centralized in `src/app/routes.js`.

Public routes:

- `/`
- `/events`
- `/events/:id`
- `/matches`
- `/matches/:id`
- `/sell`
- `/checkout/:id`
- `/my-tickets`
- `/dashboard`
- `/profile`
- `/settings`
- `/review`
- `/support`
- `/login`
- `/register`
- `/forgot-password`

Legacy `/matches` routes remain compatibility aliases for the `/events` marketplace and event-detail experience.

## Persistence

All local persistence goes through `src/storage/prototypeStorage.js`. Existing key names are preserved for compatibility with previously created prototype sessions, checkout selections, sell drafts, purchases and listings.

## Scroll Behavior

The app intentionally uses manual scroll restoration:

- New route entries start at the top unless a deliberate hash target is used.
- Browser Back/Forward restores saved scroll positions.
- The homepage starts at the true top on direct entry, refresh and logo navigation.
- `/events#categories` intentionally scrolls to the category/filter area.

Do not replace this with default browser restoration without re-testing those behaviors.

## Bundle Warning

Vite currently emits one eager application chunk. The warning appears because React, Framer Motion, Lucide icons and every route page are bundled together. This is acceptable for the prototype, but route-level dynamic imports would be the smallest future fix.
