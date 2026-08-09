# Green Ticket Hub

A secure peer-to-peer ticket resale marketplace. Buyers browse multi-category events and purchase tickets at capped prices. Sellers list tickets with automated validation and real-time dashboard tracking.

Built as a university prototype — frontend only, no backend services.

---

## Features

- **Multi-event marketplace** — Football, concerts, festivals, theatre, comedy, and motorsport
- **Interactive seat selection** — SVG stadium map with stand/section/seat picking
- **4-step seller flow** — Event → Location → Pricing (with resale cap) → Review & submit
- **Secure checkout** — Card validation, order confirmation with barcode
- **Unified account hub** — My Tickets, My Listings, edit/cancel modals in one dashboard
- **Auth flow** — Login, register, session persistence, protected route redirects
- **Cinematic design** — Dark UI, emerald accents, framer-motion animations, photography
- **Responsive** — Tested at 1440px, 1024px, 768px, and 390px

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 |
| Build | Vite 8 |
| Styling | Tailwind CSS 4 |
| Animation | Framer Motion |
| Icons | Lucide React |
| Linter | OxLint |

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Run linter
npm run lint
```

## Routes

| Path | Page |
|---|---|
| `/` | Landing page (motion hero + categories) |
| `/events` | Marketplace (browse all events) |
| `/events/:id` | Event details (seating map + listings) |
| `/matches` | Legacy alias → Marketplace |
| `/matches/:id` | Legacy alias → Event details |
| `/sell` | Sell a ticket (4-step flow) |
| `/checkout/:id` | Purchase checkout |
| `/my-tickets` | Buyer's purchased tickets |
| `/dashboard` | Seller's listings dashboard |
| `/profile` | User profile |
| `/settings` | Account settings |
| `/review` | Rate your experience |
| `/support` | Help & FAQ |
| `/login` | Authentication |
| `/register` | Registration |

## Project Structure

```
src/
├── App.jsx                     # Router, session, navigation
├── main.jsx                    # React DOM entry
├── index.css                   # Tailwind base + tokens
├── pages/
│   └── LandingPage.jsx         # Motion hero landing
├── components/
│   ├── auth/                   # Login, Register, ForgotPassword
│   ├── checkout/               # CheckoutPage
│   ├── common/                 # GlobalHeader, NotFoundPage
│   ├── confirmation/           # OrderConfirmationPage
│   ├── dashboard/              # SellerDashboardPage (My Tickets + Listings)
│   ├── marketplace/            # MarketplacePage (event grid)
│   ├── matches/                # MatchDetailsPage (seating + listings)
│   ├── motion/                 # Hero, FloatingCards, EmotionSection, etc.
│   ├── profile/                # SellerProfilePage
│   ├── review/                 # ReviewPage
│   ├── sell/                   # SellPage (4-step stepper)
│   ├── settings/               # AccountSettingsPage
│   ├── stubs/                  # MyStubsPage (alias)
│   └── support/                # SupportPage
├── data/
│   ├── events.js               # Multi-event registry
│   └── matchDetails.js         # Stadium seating data
└── utils/
    └── ticketLocation.js       # Category-aware location formatting
```

## Prototype Limitations

This is a frontend-only prototype. The following are **not** implemented:

- Backend API / database
- Real payment processing
- Email verification or password recovery
- Live wallet or IBAN payouts
- Real-time notifications
- Live chat support

All data is persisted in `localStorage` for demonstration purposes.

## License

University project — all rights reserved.
