# KrishiHaat Client

KrishiHaat is a farm-to-home harvest pre-order marketplace for Bangladesh. Buyers discover seasonal produce from verified farmer groups, pre-order by weight, pay through SSLCommerz, and track delivery. Operators manage harvest batches; admins verify operators and oversee the marketplace.

## Live site

- Client: `https://<your-client-domain>`
- Server API: `https://<your-server-domain>`
- GitHub repositories: add the client and server repository URLs before submission.

## Demo accounts

These are dedicated seed-only accounts. All use **`HarvestDemo2026!`**.

| Role | Email |
| --- | --- |
| Admin | `admin@krishihaat.demo` |
| Verified operator | `barind@krishihaat.demo` |
| Verified operator | `sundarbans@krishihaat.demo` |
| Buyer | `buyer.one@krishihaat.demo` |
| Buyer | `buyer.two@krishihaat.demo` |
| Unverified operator (verification-flow demo) | `pending.operator@krishihaat.demo` |

The demo accounts are created by the server seed script. The live site must be connected to the seeded database for these credentials to work.

## Features

- Responsive public marketplace, animated harvest cards, category and district browsing, and detailed batch pages.
- BetterAuth login/registration, JWT-protected dashboards for buyers, operators, and admins, and profile management.
- Buyers can view order and payment history; verified operators manage batches and fulfilment; admins manage crops and operator verification and review analytics.
- Server-grounded Harvest Assistant: the AI answers harvest and shopping questions using current crop and batch data, then links recommendations to real available batches. Gemini runs only on the server; the client sends prompts to the KrishiHaat API.
- SSLCommerz payment flow with server-side amount calculation and atomic inventory reservation after payment validation.

### Challenge 1 — Search, filters, and sort

Batch search, category/district filters, and sort are sent as URL-synced query parameters and evaluated by MongoDB on the server.

### Challenge 2 — Authentication and authorization

Protected API calls use a bearer JWT and server-side role checks. Registration cannot assign the admin role.

### Challenge 3 — Pagination

The batch API returns nine results per page. Search/filter/sort changes reset the page, and the URL preserves the current selection.

### Challenge 4 — Overselling prevention

After SSLCommerz validates a payment, the server conditionally decrements inventory atomically. If inventory is no longer available, the order is marked cancelled/refund-pending while the valid payment record is retained.

## Main client packages

- Next.js 16, React 19, TypeScript
- Tailwind CSS 4, DaisyUI
- BetterAuth
- Framer Motion, Lucide React
- Recharts, Sonner
- Inter and Plus Jakarta Sans font packages

## Local setup

Requirements: Node.js 20+ and the KrishiHaat server running locally.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `../templates/client.env.local.example` to `.env.local` and set:

   ```dotenv
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   NEXT_PUBLIC_AUTH_URL=http://localhost:5000
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```

3. Start the Next.js development server:

   ```bash
   npm run dev
   ```

4. Open `http://localhost:3000`.

Useful checks:

```bash
npm run lint
npm run typecheck
npm run build
```

See [the server README](../server/README.md) for API setup, database configuration, and seeding demo data.
