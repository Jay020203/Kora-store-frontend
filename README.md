# Kora Store — E-Commerce Shopping Application

A modern, responsive React 19 + TypeScript e-commerce storefront built for the **React.js Developer Technical Assessment**, backed by the local E-Commerce Assessment REST API (`http://localhost:4000/api/v1`).

## Tech Stack

- **Framework**: React 19 + React Router v8 (Framework Mode with `ssr: false` SPA configuration)
- **Language**: TypeScript 5.9 (`strict: true`, `verbatimModuleSyntax: true`)
- **HTTP Layer**: **Axios** with centralized request & response interceptors (single-flight refresh token rotation + queued replay + normalized `ApiError`)
- **Server State**: **TanStack Query v5** (`@tanstack/react-query` + Devtools) with centralized query key factory
- **Styling**: Semantic **HTML5** + pure modular responsive **CSS3** (Custom Properties, CSS Grid, Flexbox, media queries, accessible focus rings, `prefers-reduced-motion`)
- **Icons**: `lucide-react`
- **Build Tool**: Vite 8

---

## Quick Start

### 1. Start the Backend API

Clone and run the provided backend repository (`https://github.com/rao-harsh/ecommerce-assessment-api`) locally:

- API Base URL: `http://localhost:4000/api/v1`
- Swagger Documentation: `http://localhost:4000/docs`

### 2. Configure & Run the Frontend

```bash
npm install
```

Copy `.env.example` to `.env` and adjust it if your API runs elsewhere:

```env
VITE_API_BASE_URL=http://localhost:4000/api/v1
```

Start the development server:

```bash
npm run dev
```

Open the printed local URL (typically `http://localhost:5173`).

### 3. Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite + React Router dev server with HMR |
| `npm run typecheck` | Generate React Router route types and run `tsc` |
| `npm run build` | Create production build in `./build` |
| `npm run start` | Serve built assets |

To build the Docker image, pass the API address the browser should use (it is fixed at build time):

```bash
docker build --build-arg VITE_API_BASE_URL=https://api.example.com/api/v1 -t kora-store .
docker run -p 3000:3000 kora-store
```

### Demo Credentials & Coupons

- **Demo Account**: `demo@example.com` / `DemoPass123!` (quick-autofill button included on `/login`)
- **Alternate Demo Account**: `second@example.com`
- **Demo Coupons**:
  - `WELCOME10` — 10% off
  - `SAVE20` — 20% off for subtotal ≥ ₹3,000
  - `EXPIRED10` — Expired coupon (useful for testing error handling)
- **Shipping Rule** (server-calculated): ₹79 below ₹1,500 after discount; free at ₹1,500+.

---

## Architecture Overview

Feature-based modular architecture keeping transport, cache, shared UI, and business domains cleanly decoupled:

```text
app/
├── app.css                       # Entry point importing modular CSS3 layers
├── root.tsx                      # QueryClientProvider, ToastProvider, AuthProvider, AppShell, ErrorBoundary
├── routes.ts                     # Route definitions (React Router v8)
├── styles/
│   ├── tokens.css                # Design tokens (CSS custom properties)
│   ├── reset.css                 # Modern reset & base typography
│   ├── layout.css                # Semantic header/nav/footer, mobile drawer
│   ├── components.css            # Buttons, forms, badges, cards, modals, toasts, skeletons
│   └── pages.css                 # Catalog, PDP, cart, checkout, account, auth, orders
├── shared/
│   ├── api/
│   │   ├── axiosClient.ts        # ★ Primary Axios instance + single-flight 401 refresh interceptor
│   │   ├── tokenStorage.ts       # Memory + localStorage persistence with cross-tab sync
│   │   ├── apiError.ts           # Typed ApiError class & user-friendly error mapping
│   │   ├── queryClient.ts        # TanStack QueryClient with smart retry rules
│   │   └── queryKeys.ts          # Centralized query key factory
│   ├── config/env.ts             # Typed env vars + resolveAssetUrl()
│   ├── types/api.ts              # Shared envelope, pagination, and Totals types
│   ├── utils/format.ts           # INR currency, dates, countdown timer, idempotency keys
│   ├── schemas/common.schema.ts  # Email, phone, postal code validators
│   ├── hooks/                    # useDebounce, useDialogBehavior, useSecondsUntil
│   └── components/               # AppShell, ProtectedRoute, Modal, QuantityStepper, TotalsSummary, StateViews
├── features/
│   ├── auth/                     # AuthContext, login/register/logout/me API & types
│   ├── catalog/                  # Categories, Products list/detail API, hooks, ProductCard, Pagination
│   ├── cart/                     # Server-backed cart & coupon API + TanStack Query mutations
│   ├── wishlist/                 # Saved items API, hooks, WishlistButton
│   ├── account/                  # Profile patch & Delivery Address CRUD + AddressFormModal
│   └── orders/                   # Checkout quotes, idempotent order placement, history, cancel
└── routes/
    ├── home.tsx                  # Catalog discovery (hero, categories, search, filters, sort, pagination)
    ├── product-detail.tsx        # Product details, stock status, quantity selector, related items
    ├── cart.tsx                  # Cart management, stock issues banner, coupons, free-shipping meter
    ├── checkout.tsx              # Address & payment selection, quote countdown, idempotent placement
    ├── wishlist.tsx              # Saved items with Move to Cart / Remove
    ├── orders.tsx                # Paginated order history with status filters
    ├── order-detail.tsx          # Order snapshot, itemized receipt, cancel order confirmation
    ├── account.tsx               # Profile details + Delivery address book CRUD
    ├── login.tsx                 # Sign in (preserves ?redirect= target)
    ├── register.tsx              # Account registration
    └── not-found.tsx             # 404 fallback
```

---

## Key Technical Decisions & Rationale

### 1. Axios Interceptor with Single-Flight Token Refresh (`app/shared/api/axiosClient.ts`)
- **CORS Compatibility**: Only sends headers permitted by the backend (`Content-Type`, `Authorization`, `Idempotency-Key`). Avoids unwhitelisted custom headers like `X-Request-Id` that trigger CORS preflight rejection.
- **Problem**: The backend rotates refresh tokens on `POST /auth/refresh` — reusing an old refresh token fails. If 3 parallel queries (e.g., `/users/me`, `/cart`, `/wishlist`) hit `401` simultaneously, naively refreshing on each one causes race conditions and accidental logout.
- **Solution**: Concurrent 401s in a tab share one in-flight refresh promise, and a Web Lock stops several tabs from rotating the same token. The refresh runs through a **separate bare `refreshClient`** (no interceptors, so it cannot recurse), and waiting requests replay with the new token. The session is cleared only when the server rejects the refresh, not on a timeout or outage.
- **Normalization**: Every Axios/network/timeout/HTTP error is converted into a strongly typed `ApiError` carrying `status`, `code`, `message`, `details`, and helper flags (`isTransient`, `isClientError`).
- **Decoupling**: `setUnauthorizedHandler()` lets `AuthContext` react to unrecoverable session expiry without importing React context inside the HTTP client.

### 2. TanStack Query for Server State
- Server data (products, categories, cart, wishlist, addresses, orders) lives in TanStack Query instead of Redux/Context, giving automatic caching, background refetching on window focus, `keepPreviousData` smooth pagination, and declarative loading/error states.
- **Smart Retry Policy**: Skips retries on 4xx client errors (`400`, `401`, `403`, `404`, `409`, `429`), retrying only transient network/5xx errors up to 2 times.
- **Targeted Invalidation**: Placing or cancelling an order invalidates `cart`, `orders`, and `products` caches so displayed stock counts stay accurate immediately.

### 3. React Router v8 SPA Mode (`ssr: false`)
- All protected endpoints authenticate via `Authorization: Bearer <accessToken>` rather than HttpOnly cookies. Running in SPA mode avoids SSR hydration mismatches and prevents accidental token leakage across server requests, while keeping typed routes, code splitting, and route-level `ErrorBoundary`.

### 4. URL-Driven Catalog State
- Search query (`q`), `category`, `minPrice`, `maxPrice`, `inStock`, `sort`, and `page` are stored in URL search parameters so views are shareable, bookmarkable, and survive page refreshes.

### 5. Checkout Resilience & Idempotency
- Checkout strictly follows the two-step server quote workflow (`POST /checkout/quote` → `POST /orders`).
- Displays a live **10-minute quote countdown** (`expiresIn`).
- Sends an `Idempotency-Key` header (`crypto.randomUUID()`) per quote. If the outcome of an order is unknown (timeout, network or server error), the quote and key are kept so that retrying cannot create a second order.
- When the server rejects the order, e.g. `409 Conflict` (stale quote, price change, or insufficient stock), clears the stale quote, refetches the cart, and surfaces a clear recovery message.

### 6. Semantic HTML5 & Pure Responsive CSS3
- Uses semantic landmarks (`<header>`, `<nav>`, `<main>`, `<aside>`, `<article>`, `<section>`, `<footer>`), accessible `aria-*` attributes, live regions (`aria-live="polite"`) for toasts, keyboard `Escape` dismissal for modals, and `prefers-reduced-motion`.
- Responsive from mobile (360px+) through tablet and desktop using CSS Grid, Flexbox, sticky sidebars, and a mobile filter/navigation drawer.

---

## Assumptions

1. **Backend Availability**: The local API runs at `http://localhost:4000/api/v1` with CORS enabled (confirmed: `Access-Control-Allow-Origin: *`).
2. **Product Images**: Origin-relative `imageUrl` values (`/api/v1/products/{id}/image`) are resolved against `VITE_API_BASE_URL`'s origin.
3. **Cart/Wishlist Access**: Cart, wishlist, addresses, checkout, and orders require an authenticated customer session. Guests clicking "Add to Cart" or "Save for later" are redirected to `/login?redirect=<returnPath>` and returned seamlessly after sign-in.
4. **Simulated Payments**: No real card input is collected (`cash_on_delivery` and `mock_card` only, matching the API contract).
5. **Cancellation Policy**: Orders with status `confirmed` are eligible for cancellation; cancelled orders cannot be cancelled again (backend returns `409`).

---

## Trade-Offs & Known Limitations

- **Token Storage (`localStorage` + memory)**: Persists sessions cleanly across page refreshes and enables cross-tab sync via the `storage` event, which is standard for a local SPA talking to a Bearer-JWT API. In a hardened production deployment with backend changes, storing the refresh token in an `HttpOnly; Secure; SameSite=Lax` cookie while keeping the access token purely in memory would further reduce XSS exposure.
- **No Guest Cart Merging**: Because the API exposes cart endpoints only for authenticated users, unauthenticated browsing redirects to sign-in for cart/wishlist mutations. A future enhancement could stage guest items in `localStorage` and sync them on login.
- **No Automated Test Suite Yet**: Core type-safety (`typecheck`) and production bundling (`build`) are verified. Adding Vitest + React Testing Library unit tests for the Axios single-flight refresh queue and Playwright E2E tests for the checkout flow would be the top next step.
- **Live Price Updates**: Price and stock freshness are refreshed on window focus, cart visits, and quote generation rather than over WebSockets.
