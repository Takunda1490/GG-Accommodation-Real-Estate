# GG Accommodation Real Estate

Property listing and accommodation platform (W1 foundation).

## Tech stack
- **Backend:** ASP.NET Core (.NET 10 target) Web API, Clean Architecture (`GG.Accommodation.Domain`, `Application`, `Infrastructure`, `API`)
- **Database:** PostgreSQL via EF Core (Npgsql); configured for Supabase/Postgres connection string
- **Auth:** Supabase Auth (OAuth/email) on frontend; API validates Supabase JWT bearer tokens (JWKS/issuer/audience)
- **Web frontend:** React 19 + Vite (`web/`, Tailwind)
  - Pages: Dashboard, Admin (users/properties/leases), Agent (create/edit property, leases), Landlord (create property), Tenant (payments); PropertyForm component
  - Tests: Vitest (`web/vitest.config.ts`, `web/tests/`), E2E Playwright (`web/playwright.config.js`, `web/e2e/`)
- **API testing:** Bruno collection (`bruno/GG Accommodation API/`)
- **Backend tests:** `GG.Accommodation.Tests/`
- **Other integrations:** ImageKit, Resend (configured via env/secrets; optional for basic smoke)

## Repository structure
```text
.
├─ GG.Accommodation.Tests/           # Backend unit tests
├─ GG.Accommodation.API/             # Web API (controllers, Program.cs)
├─ GG.Accommodation.Application/     # DTOs, services, validation, interfaces
├─ GG.Accommodation.Domain/          # Entities, enums, value objects
├─ GG.Accommodation.Infrastructure/  # EF Core DbContext, migrations, repos, integrations
├─ web/                              # React + Vite frontend
├─ bruno/GG Accommodation API/       # Bruno requests/environments
├─ docs/                             # ERD and docs
├─ .env.example                      # Environment variable template (placeholders)
└─ GG.Accommodation.slnx
```

## Prerequisites
- .NET SDK compatible with project target (`net10.0`)
- Node.js + pnpm
- PostgreSQL/Supabase database reachable from local machine
- Supabase project (URL, anon key, auth/JWKS config) for OAuth/JWT flow
- Bruno (optional, for API smoke tests)

## Environment setup
1. Copy `.env.example` to `.env` (root) and/or configure user secrets/env vars for the API. **Never commit real secrets.**
2. Copy `web/.env.example` to `web/.env` for frontend values.
3. Required for local API + auth smoke:
   - `ConnectionStrings__DefaultConnection` (or `ConnectionStrings:DefaultConnection`) — Postgres/Supabase connection string
   - `SupabaseAuth__Issuer`, `SupabaseAuth__Audience`, `SupabaseAuth__JwksUrl` — must match Supabase project
   - `web/.env`: `VITE_API_BASE_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
4. Optional/integration-specific: ImageKit, Resend, News API keys (endpoints/features may fail without them).

**Local dev URLs (aligned):**
- API: `https://localhost:5001` and `http://localhost:5000` (`GG.Accommodation.API/Properties/launchSettings.json`)
- Web (Vite default): `http://localhost:5173`
- CORS (dev): allows `localhost:5173` / `127.0.0.1:5173`
- Set `VITE_API_BASE_URL` to the API base origin (e.g. `https://localhost:5001`) **without** `/api`; frontend appends `/api/...`. The Vite dev server proxies `/api/` to `http://localhost:5000` automatically (see `web/vite.config.js`).

## Run locally

### Backend API
```powershell
dotnet restore GG.Accommodation.slnx
dotnet build GG.Accommodation.slnx
dotnet run --project GG.Accommodation.API/GG.Accommodation.API.csproj
```
- Applies EF Core migrations and seeds initial data on startup (`SeedData.Initialize`) if DB is reachable/configured.
- Health check: `GET /api/health`
- HTTPS dev cert may require trust: `dotnet dev-certs https --trust`

### Web frontend
```powershell
cd web
pnpm install
pnpm dev
```
- Open the Vite URL shown in terminal (typically `http://localhost:5173`).

### Tests
```powershell
# Frontend unit tests
cd web
pnpm install
pnpm test        # Vitest

# Frontend E2E
pnpm exec playwright test

# Backend tests (from repo root)
dotnet test GG.Accommodation.slnx
```

### Backend test coverage
The `GG.Accommodation.Tests` project uses xUnit, Moq, FluentValidation.TestHelper, and ASP.NET Core MVC Testing.
- **Domain tests:** Entity state transitions (Property), value objects (Money, Address), User/Lease/Payment/Notification entities
- **Application service tests:** PropertyService (create rental/sales, filtering), LeaseService (create), PaymentService (GetMyPaymentsAsync auth/roles), NotificationService
- **Validator tests:** CreateRentalPropertyDto, CreateSalesPropertyDto, CreateLeaseDto
- **Integration tests:** Repositories (Property, Lease, Payment, Notification, User), Endpoints (Health, Properties, Leases, Payments, Notifications), DbContext, SeedData, UnitOfWork

Run a single test class:
```powershell
dotnet test GG.Accommodation.Tests/GG.Accommodation.Tests.csproj --filter "FullyQualifiedName~PaymentService_GetMyPaymentsAsync_Tests"
```

## Auth, roles, and RLS checks

### OAuth -> API auth -> Property CRUD (intended flow)
1. Sign in via web app (`/login`) using Supabase OAuth/email.
2. Frontend obtains Supabase session/access token (`session.access_token`).
3. API requests include `Authorization: Bearer <Supabase JWT>` for protected endpoints.
4. Property/lease/notification endpoints require authenticated users; create/update/delete/image property operations require `AgentOrAdmin` policy (API-side role enforcement).

### Verification status (W1-D7, local smoke)
- **API:** `dotnet run` startup OK (with required env/secrets configured), `GET /api/health` → `200 {"status":"Healthy"}`.
- **Web:** Vite app loads, Google OAuth sign-in via Supabase succeeds, authenticated browse/detail requests succeed.
- **Dashboard data:** Admin, Agent, Landlord, and Tenant dashboards render data fetched from the API (properties, leases, payments).
- **Auth/RBAC (API):** Supabase JWT validated; `app_metadata.app_role` mapped to role claims for authorization. Property mutations require `AgentOrAdmin`; Admin token authorized for CRUD.
- **Property CRUD (Bruno, end-to-end):** Create `201` → Get `200` → Update `204` → Get `200` → Delete `204` → Get `404` (verified against running API/DB).
- **API role/policy checks:** enforced in code (`Program.cs` policies, controller `[Authorize]`, service checks) and exercised in smoke test.
- **Role claim mapping:** `Program.cs` `OnTokenValidated` mirrors `app_metadata.app_role` into `ClaimTypes.Role` so ASP.NET Core `RequireRole` policies work. Controllers (`PaymentsController`, `LeasesController`, `NotificationsController`) read the `app_role` claim first, falling back to `ClaimTypes.Role`.
- **Supabase DB RLS (configured):** `Users`, `Properties`, `PropertyImages`, `Leases`, `Notifications` have RLS enabled with policies defined in `supabase/migrations/20261118120000_rls_policies.sql` (defense-in-depth: the .NET API uses a privileged/owner connection that bypasses RLS; `anon`/`authenticated` client access is role-scoped via `app_metadata.app_role`). Apply with the Supabase SQL editor or `supabase db push`.

## Bruno smoke tests
- Collection: `bruno/GG Accommodation API/`
- Environment: `environments/local.yml` (`baseUrl=https://localhost:5001`, `accessToken`, IDs)
- Use `Health Check` first, then set `accessToken` (Supabase JWT) and required IDs for protected CRUD requests.
- Note: project uses Supabase Auth; there is no local `/api/auth/login` endpoint. Some requests (e.g. legacy/booking placeholders) may not map to implemented controllers—verify against `GG.Accommodation.API/Controllers`.

## Known W1 gaps / blockers
- **Auth/user provisioning alignment:** provisioned by `supabase/migrations/20261118130000_auth_user_provisioning.sql` — a trigger on `auth.users` inserts a `public."Users"` row keyed by `auth.users.id` (default role `Tenant`), and a Custom Access Token Hook injects `app_metadata.app_role` from `public."Users".Role"` (source of truth). **Completed:** enable the hook in Dashboard → Authentication → Hooks → `public.custom_access_token_hook`, then re-sign-in. Change roles by updating `public."Users".Role"`.
- **Auth/user provisioning alignment:** provisioned by `supabase/migrations/20261118130000_auth_user_provisioning.sql` — a trigger on `auth.users` inserts a `public."Users"` row keyed by `auth.users.id` (default role `Tenant`), and a Custom Access Token Hook injects `app_metadata.app_role` from `public."Users"."Role"` (source of truth). **Manual step:** enable the hook in Dashboard → Authentication → Hooks → `public.custom_access_token_hook`, then re-sign-in. Change roles by updating `public."Users"."Role"`.
- **Local/runtime dependencies:** smoke tests require reachable Postgres/Supabase, valid JWTs, trusted HTTPS dev certs when using HTTPS, and optional integration keys (ImageKit, Resend, etc.). `.env` loading is not automatic for all API settings—use env vars/user-secrets as needed.
- **RLS SQL versioned:** policies live in `supabase/migrations/` (schema intent in `docs/ERD.md`).
- `GET /weatherforecast` template endpoint removed; `GET /api/health` added for basic reachability.

## Project management (manual)
- Trello: move verified W1 cards to **Done/Review**; add/log blocker **“Define Supabase RLS policies for core tables (RLS enabled, none configured)”** in **Blocked** (manual, outside this repo).
