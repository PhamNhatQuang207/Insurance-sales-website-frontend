# BIC Insurance Frontend

Single-page web application built with **Angular 20** (Standalone Components, Zoneless Change Detection, and Angular Signals) for an online insurance storefront, paired with the [BIC Insurance API (ASP.NET Core 8)](https://github.com/PhamNhatQuang207/Insurance-sales-website-Backend). It provides insurance product catalog browsing, category navigation, dynamic static-CMS pages, JWT authentication with automatic refresh token rotation, shopping cart management, guest & authenticated checkout, user profile editing, and an admin page editor.

## Tech Stack

- **Framework & Architecture:** Angular 20 (Standalone Components, Route-Level Lazy Loading, `provideZonelessChangeDetection`)
- **State & Reactivity:** Angular Signals (`signal`, `computed`), RxJS, `ChangeDetectionStrategy.OnPush`
- **UI & Feedback:** Angular Material 20 (`MatExpansionModule`, `MatIconModule`, `MatSnackBar` notifications, `MatDialog` confirmation modals)
- **Auth & Networking:** Functional `HttpInterceptorFn` with JWT Bearer injection and single-flight 401 refresh retry, functional `CanActivateFn` route guards (`authGuard`, `adminGuard`), runtime `config.json` API configuration
- **Testing & Delivery:** Karma + Jasmine (headless Chrome CI runner), multi-stage `node:22-alpine` -> `nginx:1.27-alpine` Docker image, Docker Compose

## Architecture & Project Structure

The codebase follows a modular `core` / `layout` / `shared` / `features` architecture with route-level code splitting:

```text
src/app/
├── core/
│   ├── config/         # AppConfig model & runtime AppConfigService (loads /config.json)
│   ├── guards/         # authGuard and adminGuard (async refresh-aware route protection)
│   ├── interceptors/   # authTokenInterceptor (Bearer header + single-flight 401 token refresh)
│   ├── models/         # Strictly typed DTOs and domain interfaces aligned with Insurance-sales-website-Backend
│   ├── services/       # AuthService (Signals), NotificationService, ProductService, CategoryService, CartService, OrderService, PageService, UserService
│   └── utils/          # Shared email/password validators and RFC 7807 ProblemDetails error parser
├── layout/
│   ├── header/         # Navigation bar, category mega-menus, cart/profile links, auth modal trigger
│   └── footer/         # Company information and policy page links
├── shared/
│   └── components/     # AuthModalComponent (login/register popup) and ConfirmDialogComponent
├── features/
│   ├── account/        # Authenticated user profile & password update page
│   ├── admin/          # Role-guarded static CMS page editor
│   ├── cart/           # Persistent user shopping cart with per-item editing & single-item checkout
│   ├── checkout/       # Insurance policy purchase form (supports guest checkout & productId pre-selection)
│   ├── home/           # MyBIC mobile app showcase page
│   ├── pages/          # Dynamic static-content renderer (/page/:pageName)
│   └── products/       # Product detail view (/products/:slug) with Angular Material accordions
├── app.config.ts       # Application providers (Zoneless, Router scroll restoration, HttpClient + Interceptor, AppInitializer)
└── app.routes.ts       # Lazy-loaded feature routes with wildcard fallback
```

### Key Engineering Highlights

- **Zoneless Signals & `OnPush` Rendering:** Replaced manual `ChangeDetectorRef` and `setTimeout` workarounds with Angular Signals (`signal`, `computed`) and `ChangeDetectionStrategy.OnPush` across components and `AuthService`.
- **Single-Flight Refresh Token Interceptor:** `authTokenInterceptor` attaches `Authorization: Bearer <token>` on API calls, shares a single in-flight `POST /Auth/refresh-token` observable (`shareReplay(1)`) when an HTTP `401` occurs, and retries queued requests cleanly once refreshed.
- **Zero-Rebuild Docker Config Injection:** Nginx entrypoint script `nginx/40-generate-config.sh` writes `/usr/share/nginx/html/config.json` from the `API_URL` environment variable on container startup, served with `Cache-Control: no-store`.
- **Non-Blocking UX:** Replaced native `alert()` / `confirm()` popups with Angular Material `MatSnackBar` notifications and `MatDialog` confirmations, plus `switchMap` request cancellation on route navigation and `isSubmitting` double-click guards.

## Getting Started

### Option 1: Run with Docker Compose (Recommended)

Run the frontend in Nginx alongside the [BIC Insurance API](https://github.com/PhamNhatQuang207/Insurance-sales-website-Backend) backend (default backend URL `http://localhost:8080`):

1. Start the backend stack first in `Insurance-sales-website-Backend`:

   ```bash
   docker compose up -d --build
   ```

2. (Optional) Copy `.env.example` to `.env` if you need a custom port or backend `API_URL`:

   ```bash
   cp .env.example .env
   ```

3. Build and start the frontend container:

   ```bash
   docker compose up -d --build
   ```

4. Open [http://localhost:4200](http://localhost:4200). Health check endpoint:

   ```bash
   curl http://localhost:4200/health
   # healthy
   ```

5. Stop containers:

   ```bash
   docker compose down
   ```

### Option 2: Local Development (`ng serve`)

1. Install dependencies:

   ```bash
   npm ci
   ```

2. Check `public/config.json` matches your running backend URL:
   - Use `http://localhost:8080` when connecting to the Dockerized backend (`docker compose up`).
   - Use `http://localhost:5098` when running the backend locally via `dotnet run`.

3. Start the Angular dev server on `http://localhost:4200`:

   ```bash
   npm start
   ```

## Testing & Production Build

- Run headless unit tests (Chrome Headless):

  ```bash
  npm run test:ci
  ```

- Generate an optimized production bundle (`dist/bic-fe/browser`):

  ```bash
  npm run build:prod
  ```
