# TixHub Backend Integration

This document records how the React frontend was connected to the Node.js/Express API and PostgreSQL database.
It can be used as source material for Chapter 4 (Implementation) and Chapter 5 (Testing) of the FYP2 report.

## 1. Architecture (three tiers)

```
React 19 SPA (Vite, port 5173)
   │  fetch /api/...  (JWT in Authorization header)
   ▼
Express REST API (Node.js, port 5000)      server/src/app.js
   │  Sequelize ORM
   ▼
PostgreSQL database "tixhub"               server/migrations/
```

In development Vite proxies `/api` to `http://localhost:5000` (`vite.config.js`), so the browser only talks to one origin.

## 2. Folder structure (backend)

```
server/
├── migrations/                 Creates the 6 tables (sequelize-cli)
├── src/
│   ├── app.js                  Express app, routes, error handling
│   ├── server.js               Connects to PostgreSQL and starts the API
│   ├── config/database.js      Reads DATABASE_URL from .env
│   ├── models/                 User, SellerProfile, Event, Ticket, Order, Review + associations
│   ├── middleware/             JWT auth (requireAuth), error handler
│   ├── routes/                 auth, events, tickets, orders, reviews, sellers
│   ├── services/
│   │   ├── trustScore.js       Seller Trust Score formula
│   │   ├── marketStats.js      Demand indicator + smart price suggestion
│   │   └── serializers.js      Converts DB rows to the shapes the frontend uses
│   └── seed/                   Prototype data + seed script
├── tests/api.test.js           Automated API tests (node:test)
└── uploads/                    Uploaded ticket files
```

## 3. Database tables

| Table | Key columns | Relationships |
| --- | --- | --- |
| Users | id, fullName, email (unique), phone, passwordHash | 1–1 SellerProfiles, 1–N Orders, 1–N Reviews |
| SellerProfiles | id, userId, publicId, displayName, ratingSum, reviewCount, completedSales, deliveredOrders, totalOrders, trustScore | 1–N Tickets, 1–N Reviews |
| Events | id, title, category, eventDate, kickoff, venueName, city, faceValue | 1–N Tickets |
| Tickets (listings) | id, eventId, sellerProfileId, stand, section, row, seats, quantity, price, fee, status, ticketFile | N–1 Events, N–1 SellerProfiles, 1–N Orders |
| Orders | id, reference, buyerId, ticketId, quantity, ticketPrice, fee, total, status, confirmedAt, deliveredAt | N–1 Users, N–1 Tickets, 1–1 Reviews |
| Reviews | id, orderId (unique), sellerProfileId, buyerId, rating 1–5, tags, comment | N–1 SellerProfiles, 1–1 Orders |

Status values: Ticket `Active → Sold` (or `Withdrawn`). Order `pending → confirmed → delivered` (or `cancelled`).

## 4. API endpoints

| Method | Endpoint | Auth | Purpose | Requirement |
| --- | --- | --- | --- | --- |
| POST | /api/auth/register | – | Create account (+ seller profile), returns JWT | FR1 |
| POST | /api/auth/login | – | Log in, returns JWT | FR1 |
| GET | /api/auth/me | ✓ | Current user | FR1 |
| GET | /api/events?q=&category=&city= | – | Upcoming events with demand and prices | FR2, FR5 |
| GET | /api/events/:id/tickets | – | Active listings for an event, with seller Trust Score | FR2, FR6 |
| GET | /api/tickets?event=&city=&date=&maxPrice= | – | Search listings across events | FR2 |
| GET | /api/events/:id/price-suggestion | – | Suggested price, range and cap | FR4 |
| GET | /api/events/:id/demand | – | Low / Medium / High demand | FR5 |
| POST | /api/tickets (multipart) | ✓ | Create listing, optional ticket file | FR3 |
| GET | /api/tickets/mine | ✓ | My Listings | FR3 |
| PATCH | /api/tickets/:id/withdraw | ✓ | Withdraw own listing | FR3 |
| GET | /api/sellers/:id | – | Public seller profile, reviews, active listings | FR6 |
| GET | /api/sellers/:id/trust-score | – | Trust Score with breakdown | FR6 |
| POST | /api/orders | ✓ | Buy a listing (pending → confirmed, ticket Sold) | FR7 |
| GET | /api/orders/mine | ✓ | My Tickets (order tracking) | FR7 |
| PATCH | /api/orders/:reference/status | ✓ | Mark delivered (buyer/seller) or cancelled (seller) | FR7 |
| POST | /api/reviews | ✓ | Rate the seller after delivery (once per order) | FR8 |

## 5. Algorithms

### 5.1 Seller Trust Score (Objective 2, FR6), `services/trustScore.js`

```
Trust Score = 0.5 × Rating score + 0.3 × Delivery score + 0.2 × Experience score

Rating score     = (average buyer rating ÷ 5) × 100        (70 if no reviews yet)
Delivery score   = (delivered orders ÷ closed orders) × 100  (closed = delivered + cancelled)
Experience score = min(completed sales ÷ 100, 1) × 100
```

A seller with no sales and no reviews has no score and is shown as **New seller** (report Limitation 2).
The score is recalculated whenever an order is delivered or cancelled and whenever a review is submitted.

Example (Alya Rahman): rating 4.9 → 98; delivery 184/186 → 99; experience 184 sales → 100;
score = 0.5×98 + 0.3×99 + 0.2×100 = **99**.

### 5.2 Real-time demand indicator (Objective 3, FR5), `services/marketStats.js`

```
ratio = tickets sold for the event in the last 7 days ÷ active listings for the event
High   if ratio ≥ 1.0
Medium if ratio ≥ 0.4
Low    otherwise
```

### 5.3 Smart price suggestion (Objective 3, FR4), `services/marketStats.js`

```
base      = median price of sales in the last 30 days (needs ≥ 3 sales)
            otherwise median price of current listings
            otherwise face value × 1.10
adjusted  = base × 1.03 (High demand) | × 0.97 (Low demand) | × 1.00 (Medium)
cap       = face value × 1.30                     (no listing may exceed this)
suggested = min(adjusted, cap)
range     = suggested × 0.95  to  suggested × 1.05  (both limited to the cap)
```

The cap is enforced on the server (POST /api/tickets returns 400) as well as in the Sell form.

## 6. Security measures

- Passwords hashed with bcrypt (10 salt rounds) and never returned by the API (default scope excludes `passwordHash`).
- JSON Web Tokens (7-day expiry) are required for every route that changes data.
- Users can only withdraw their own listings, view their own orders and review their own delivered orders.
- Purchases run in a database transaction with a row lock, so two buyers cannot buy the same listing.
- Uploads accept only PDF/JPG/PNG up to 5 MB.
- Secrets are kept in `server/.env` (not committed).

## 7. Frontend changes

| File | Change |
| --- | --- |
| `src/api/client.js` | New: fetch wrapper with JWT, error handling, one function per endpoint |
| `src/api/catalog.js` | New: loads events, sellers and listings from the API into the shared data arrays |
| `src/main.jsx` | Loads the catalogue before rendering the app |
| `vite.config.js` | `/api` proxy to the backend |
| `src/App.jsx` | Session now stores the JWT and seller id |
| `features/auth/AuthPage.jsx` | Register and log in call the API (real password check) |
| `features/events/EventDetailsPage.jsx` | Listings loaded per event from the API |
| `features/events/MarketplacePage.jsx` | Low / Medium / High demand labels |
| `features/selling/SellPage.jsx` | Listing + ticket file sent to the API; price suggestion, comparables and cap from the API |
| `features/checkout/CheckoutPage.jsx` | Purchase creates a real order |
| `features/account/SellingDashboardPage.jsx` | My Tickets / My Listings from the API; Confirm received, Rate seller, Withdraw |
| `features/support/ReviewPage.jsx` | Review saved to the API; shows the seller's updated Trust Score |
| `features/sellers/SellerProfilePage.jsx`, `data/sellers.js` | Seller profile, reviews and listings from the API |

## 8. Test results

### 8.1 Automated API tests (`cd server && npm run db:reset && npm test`)

| # | Test | Result |
| --- | --- | --- |
| 1 | FR1 register, duplicate email rejected, login, wrong password rejected | Pass |
| 2 | NFR Security: bcrypt hash stored, protected route without token → 401 | Pass |
| 3 | FR2 search/filter by city, max price, keyword | Pass |
| 4 | FR4 price suggestion within face value + 30% cap | Pass |
| 5 | FR5 demand indicator returns Low/Medium/High (seeded event = High) | Pass |
| 6 | FR3 create listing with file; price above cap → 400 | Pass |
| 7 | FR6 Trust Score on listings, breakdown weights, new seller = no score | Pass |
| 8 | FR7 purchase; seller cannot buy own listing; sold ticket cannot be bought twice → 409 | Pass |
| 9 | FR8 review blocked before delivery, allowed after, only once; score updates | Pass |

9 / 9 passed.

### 8.2 End-to-end browser tests (Playwright, Chromium 1440×900)

| Scenario | Steps | Result |
| --- | --- | --- |
| Browse | Open /events → 7 events loaded from PostgreSQL with demand + listing count | Pass |
| Log in | buyer@tixhub.test → redirected to My Tickets showing 2 orders from DB | Pass |
| Confirm delivery | Click "Confirm received" → order becomes delivered | Pass |
| Review | Click "Rate seller" → 5 stars + comment → saved; new Trust Score shown | Pass |
| Purchase | Event → Select Ticket → Checkout → test card → order reference; listing removed from event | Pass |
| Register + sell | New account → Sell → choose event → seat details → upload PDF → price (above cap rejected) → publish → appears in My Listings as Active | Pass |
| Seller profile | /sellers/seller-ar shows Trust Score breakdown, reviews and live listings | Pass |
| Withdraw | demo@tixhub.test → My Listings → Withdraw → status Withdrawn | Pass |

## 9. Test run on the student's laptop (15 Nov 2026)

Environment: Windows 11 laptop, Node.js 24.18, npm 11.16, PostgreSQL 18 (local), Vite dev server + Express API.

### 9.1 Setup and automated tests (`setup-and-test-windows.bat`, log in `setup-log.txt`)

| Step | Result |
| --- | --- |
| Database + user created | OK |
| Migration (6 tables) | OK: `create-core-tables: migrated` |
| Seed | Users=11, SellerProfiles=11, Events=7, Tickets=94, Orders=42, Reviews=9 |
| `npm run db:check` | Connected to PostgreSQL, all 6 tables populated |
| `npm test` | **9 / 9 passed**, 0 failed (3.0 s) |
| Frontend build | OK (built in 1.45 s) |

### 9.2 Integration tests through the running website (browser, http://localhost:5173 via Vite proxy)

| # | Test | Result |
| --- | --- | --- |
| 1 | API health | Pass |
| 2 | Events loaded from database | Pass (7 events) |
| 3 | Event listings include seller Trust Score | Pass (7 listings) |
| 4 | Search filter: Jeddah, max SAR 400 | Pass (21 results) |
| 5 | Demand indicator | Pass (High, ratio 1.29) |
| 6 | Price suggestion within cap | Pass (suggested SAR 452, range 429–475, cap 520) |
| 7 | Protected route without login → 401 | Pass |
| 8 | Wrong password rejected | Pass |
| 9 | Register new account | Pass |
| 10 | Duplicate email rejected (409) | Pass |
| 11 | Seller login | Pass |
| 12 | Listing above price cap rejected | Pass ("exceeds the permitted maximum of SAR 520") |
| 13 | Create listing with PDF ticket file | Pass |
| 14 | Seller cannot buy own listing | Pass |
| 15 | Buyer purchases ticket (order confirmed) | Pass |
| 16 | Sold ticket cannot be bought again | Pass |
| 17 | Order appears in My Tickets | Pass |
| 18 | Review blocked before delivery | Pass |
| 19 | Buyer confirms ticket received | Pass |
| 20 | Review saved after delivery | Pass |
| 21 | Second review on same order rejected | Pass |
| 22 | Seller withdraws listing | Pass |
| 23 | Public seller profile with reviews | Pass (Trust 99) |

**23 / 23 passed.**

### 9.3 User-interface tests (clicked through the screens)

| Scenario | Result |
| --- | --- |
| Log in as buyer@tixhub.test → My Tickets shows 2 orders from database | Pass |
| Rate seller (5 stars + comment) → "Review Submitted", seller Trust Score shown (95) | Pass |
| Events → Midnight Echoes Tour → Select Ticket → Checkout → test card → order TXH-CONF-814230, SAR 456 | Pass (order saved in database) |

## 10. Account, Settings and Email notifications (added 15 Nov 2026)

### 10.1 New table and columns (migration `20261115000000-account-settings-and-emails`)

| Change | Purpose |
| --- | --- |
| `Users.notifyEmail` (boolean) | User's email-notification setting |
| `Users.avatarFile` | Uploaded profile photo |
| `Users.passwordChangedAt` | Shown in Settings > Security |
| `Users.deletedAt` | Account deletion (anonymised, history kept) |
| `EmailMessages` table | Every email TixHub creates (to, subject, body, kind, status) |

### 10.2 New endpoints (all require login)

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | /api/account | Profile, own Trust Score, reviews received, recent orders and listings |
| PATCH | /api/account | Update name, email, phone |
| POST | /api/account/avatar | Upload profile photo (JPG/PNG/WebP, max 2 MB) |
| PATCH | /api/account/password | Change password (current password required) |
| PATCH | /api/account/settings | Turn email notifications on/off |
| GET | /api/account/payment-cards | Cards used in past orders (last 4 digits only) |
| GET | /api/account/emails | The user's email inbox |
| DELETE | /api/account | Delete account (password required; blocked while orders await delivery) |

### 10.3 Email design

Every email is saved in `EmailMessages` and shown in **Settings > Notifications & email inbox**, so it works offline.
If `SMTP_USER` and `SMTP_PASS` are set in `server/.env` (Gmail App Password), the same email is also delivered
through Gmail with Nodemailer. Status values: `saved` (inbox only), `sent` (delivered), `failed` (SMTP error, the
user's action still succeeds), `muted` (notifications turned off; security emails are always sent).

| Trigger | Recipient | Email |
| --- | --- | --- |
| Register | User | Welcome to TixHub |
| Listing created | Seller | Your listing is live |
| Purchase | Buyer | Order confirmed |
| Purchase | Seller | Your ticket sold (price, fee, payout) |
| Order delivered | Buyer | Ticket received, please rate your seller |
| Order delivered | Seller | Delivery confirmed + new Trust Score |
| Order cancelled | Buyer | Order cancelled |
| Review submitted | Seller | New review + new Trust Score |
| Password changed | User | Security alert |
| Profile updated | User | Profile updated |

### 10.4 Test results

- `npm test`: **13 / 13 passed** on the laptop (9 original + 4 new: profile read/update and duplicate email,
  notification setting and payment cards, all 6 email triggers, change password then delete account).
- SMTP delivery tested against a local test mail server: email delivered (`status = sent`); with the mail server
  stopped, the profile update still succeeded and the email was marked `failed`.
- Laptop UI test: Profile shows real data; Settings shows real profile, payment-card history and inbox;
  editing the phone number saved to the database and added "Your TixHub profile was updated" to the inbox.
