# KrishiHaat Client

KrishiHaat is a full-stack farm-to-home harvest pre-order marketplace for Bangladesh. It connects buyers with verified farmer groups, supports SSLCommerz payments, and provides dedicated dashboards for buyers, operators, and administrators.

## Live Deployment

| Resource | URL |
| --- | --- |
| Client | https://ahadsportfolio-krishihaat-client.vercel.app |
| Server API | https://krishihaat-server-iota.vercel.app |
| API health | https://krishihaat-server-iota.vercel.app/api/health |
| Server repository | https://github.com/Ahadsportfolio/krishihaat-server |
| Client repository | https://github.com/Ahadsportfolio/krishihaat-client |

## Demo Accounts

All demo accounts use the dedicated password `HarvestDemo2026!`.

| Role | Email | Password | Intended use |
| --- | --- | --- | --- |
| Admin | `admin@krishihaat.demo` | `HarvestDemo2026!` | Crops, operator verification, batches, payments, and analytics |
| Verified operator | `barind@krishihaat.demo` | `HarvestDemo2026!` | Create batches and manage orders/status |
| Verified operator | `sundarbans@krishihaat.demo` | `HarvestDemo2026!` | Alternate operator dashboard |
| User / buyer | `buyer.one@krishihaat.demo` | `HarvestDemo2026!` | Pre-order, checkout, and order history |
| User / buyer | `buyer.two@krishihaat.demo` | `HarvestDemo2026!` | Alternate buyer account |
| Unverified operator | `pending.operator@krishihaat.demo` | `HarvestDemo2026!` | Verification-banner and approval-flow demo |

These accounts are created by the idempotent server seed script. They work only when the client is connected to the seeded database.

## Features

- Sticky, responsive navigation with active route highlighting and mobile menu
- Role-aware navbar and authenticated profile dropdown
- Animated hero and harvest batch cards
- Search, category, district, and sort controls synchronized with the URL
- MongoDB-backed pagination with nine batches per page
- Batch details, sold-out state, live total calculation, and pre-order form
- Buyer, operator, and admin dashboards
- Operator verification and crop/batch lifecycle management
- Server-grounded Harvest Assistant powered by Gemini
- SSLCommerz payment flow and payment/order history
- Recharts analytics, Sonner toasts, loading states, custom 404 page, and confirmation modals
- Reload-safe route and role handling

## Assignment Challenges

### Challenge 1 — Search, filters, and sorting

`/batches` sends `search`, `category`, `district`, and `sort` as URL query parameters. MongoDB applies the query and changing a filter resets `page` to `1`.

### Challenge 2 — Authentication and authorization

Registration accepts only `user` or `operator`. Protected API requests use signed JWTs, while the server independently verifies the authenticated email and role.

### Challenge 3 — Server-side pagination

Batch listings are paginated in MongoDB with a default limit of nine results. Filter changes reset pagination and selected controls remain in the URL.

### Challenge 4 — Overselling prevention

After SSLCommerz validation, the server conditionally decrements inventory with an atomic batch update. If the stock condition fails, the order becomes `cancelled` with `refund_pending` while the valid payment record remains.

## AI Harvest Assistant

The client sends questions to the KrishiHaat server. The server loads current crops and available batches, sends database-grounded context to Gemini, and returns a reply plus matching batch recommendations. Gemini credentials and SDK calls remain server-side.

## Tech Stack

- Next.js 16 App Router
- React 19 and TypeScript
- Tailwind CSS 4 and DaisyUI
- BetterAuth
- Framer Motion and Lucide React
- Recharts
- Sonner
- Inter and Plus Jakarta Sans

## Project Structure

```text
src/
├── app/                 # App Router pages and layouts
├── components/          # Public, auth, dashboard, and UI components
└── lib/                 # API, auth, districts, and shared types
```

## Local Setup

**Requirements:** Node.js 20+ and the KrishiHaat server.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the environment template:

   ```bash
   copy ..\templates\client.env.local.example .env.local
   ```

3. Configure local public URLs:

   ```dotenv
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   NEXT_PUBLIC_AUTH_URL=http://localhost:5000
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```

4. Start the client:

   ```bash
   npm run dev
   ```

5. Open http://localhost:3000.

Do not place MongoDB, JWT, SSLCommerz, or Gemini secrets in `NEXT_PUBLIC_*` variables.

## Validation

```bash
npm run lint
npm run typecheck
npm run build
```

## Submission Quick Test

1. Open the live site and verify public batches and batch details.
2. Sign in with `buyer.one@krishihaat.demo`.
3. Open `/batches`, test search/filter/sort and reload URLs.
4. Sign in with `barind@krishihaat.demo` to test verified operator tools.
5. Sign in with `admin@krishihaat.demo` to test crops, verification, and analytics.
6. Test reloads for public and role dashboard routes.

See the [server README](../server/README.md) for API setup and database seeding.
