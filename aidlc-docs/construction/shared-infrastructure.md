# Shared Infrastructure — MentoPass MVP-1

> Tech decisions and coding standards that apply across ALL units.
> Completed before any unit Construction begins.

<!-- To be completed when Construction phase starts -->

## Tech Stack Decisions

### Frontend

| Layer | Choice | Version | Rationale |
|---|---|---|---|
| Framework | Next.js | 16.2 | SSR/SSG for SEO on public event pages, App Router, single codebase for public + organizer + admin panels, ~400% faster dev startup, Turbopack stable |
| Language | TypeScript | 5.x | Strict mode — type safety across all components and API calls |
| Styling | Tailwind CSS | v4 | Utility-first — no custom CSS files, consistent design system, mobile-first |
| Forms | React Hook Form | latest | Handles the 6-step event creation wizard and checkout form — minimal re-renders |
| Validation | Zod | latest | Schema validation paired with React Hook Form — shared types frontend+backend |
| HTTP Client | Axios | latest | API calls from client components; interceptors for auth token + 401 handling |
| Server State | TanStack Query | v5 | Organizer dashboard + admin panel: live data, loading/error states, auto-refetch |
| Icons | Lucide React | latest | Tree-shakable icon set — clean, consistent across all panels |
| Rich Text | TipTap | latest | Event description editor in organizer panel (REQ-006) — extensible, headless |
| Dates | Day.js | latest | Lightweight date formatting for event dates, sale windows, payout periods |

### Backend

| Layer | Choice | Version | Rationale |
|---|---|---|---|
| Framework | Laravel | 13.x | Rapid REST API development, Eloquent ORM, built-in Mail/Queues/Rate Limiting, API Resources, ideal for solo developer |
| Language | PHP | 8.3+ | Required by Laravel 13 |
| Auth | Laravel Sanctum | latest | Lightweight API token auth — simpler than Passport for this use case |

### Database

| Layer | Choice | Version | Rationale |
|---|---|---|---|
| Database | PostgreSQL | 17 | Relational data model (events→tiers→orders→payouts), strong data integrity, handles concurrent ticket reservations well, widely supported by hosting providers, supported until 2029 |

### File Storage

| Layer | Choice | Version | Rationale |
|---|---|---|---|
| File Storage | Cloudflare R2 | — | Zero egress fees (critical for event banners), S3-compatible API (Laravel Storage facade works identically), 10GB + 1M requests/month free tier, fast global CDN included |

### Email

| Layer | Choice | Version | Rationale |
|---|---|---|---|
| Email Service | Resend | — | 3,000 emails/month free tier, excellent deliverability for QR ticket emails, clean Laravel driver (`resend/resend-laravel`), delivery tracking included |

### Payment Gateway

| Layer | Choice | Version | Rationale |
|---|---|---|---|
| Payment Gateway | TBD | — | Candidates: SSLCommerz, ShurjoPay, Portwallet — must support bKash, Nagad, and Cards for Bangladesh market. Decision deferred. |

### Hosting & Deployment

| Layer | Choice | Rationale |
|---|---|---|
| Server | EBN Host (VPS) | Existing subscription, BD-based datacenter — lowest latency for Bangladesh users, BDT billing |
| Domain | `mentopass.mentogrid.com` | Subdomain of existing mentogrid.com — free, no new domain needed, clean URLs, can migrate to mentopass.com later with zero code changes |
| Web Server | Nginx | Routes by `server_name` — MentoGrid and MentoPass coexist on same server without conflict |
| PHP Runtime | PHP-FPM 8.3 | Standard Laravel production setup |
| Node.js Runtime | PM2 | MentoPass Next.js on port 3001 (MentoGrid uses 3000) |
| SSL | Let's Encrypt | Wildcard cert `*.mentogrid.com` covers subdomain — or separate cert for `mentopass.mentogrid.com` |
| Version Control | GitHub | 2 repositories — one per app |

**Architecture on EBN Host (coexisting with MentoGrid):**
```
EBN Host — single VPS
│
├── Nginx ← routes by server_name
│    │
│    ├── server_name: mentogrid.com
│    │    ├── /api/*        ──► MentoGrid Laravel (PHP-FPM, port 9000)
│    │    ├── /storage/*    ──► MentoGrid storage
│    │    └── /*            ──► MentoGrid Next.js (PM2, port 3000)
│    │
│    └── server_name: mentopass.mentogrid.com
│         ├── /api/*        ──► MentoPass Laravel (PHP-FPM, port 9001)
│         ├── /storage/*    ──► MentoPass R2 (Cloudflare CDN — not local)
│         └── /*            ──► MentoPass Next.js (PM2, port 3001)
│
├── PostgreSQL 17
│    ├── mentogrid DB   ← MentoGrid
│    └── mentopass DB   ← MentoPass (already created)
│
├── PHP-FPM 8.3
│    ├── mentogrid pool (port 9000 or socket)
│    └── mentopass pool (port 9001 or socket)
└── PM2
     ├── mentogrid-frontend (port 3000)
     └── mentopass-frontend (port 3001)
```

**Migration path to own domain (zero code changes):**
```
1. Register mentopass.com
2. Point DNS A record to same EBN Host IP
3. Add server_name mentopass.com to Nginx config
4. Get Let's Encrypt cert for mentopass.com
5. Add 301 redirect: mentopass.mentogrid.com → mentopass.com
Done — no code changes required
```

---

## Audit Trail

### Package
`spatie/laravel-activitylog` v4.12 — industry standard Laravel audit package.
Automatically captures old and new values on model changes. Stored in `activity_log` table.

### Table: `activity_log` (created by package migration)

| Column | Purpose |
|---|---|
| `id` | Primary key |
| `log_name` | Audit category: `organizer`, `event`, `commission`, `payout`, `order` |
| `description` | Action performed: `created`, `updated`, `deleted`, `banned`, `unbanned`, `approved`, `rejected`, `taken_down`, `completed` |
| `subject_type` | Model class (e.g. `App\Models\Organizer`) |
| `subject_id` | Model ID |
| `causer_type` | Who performed the action (e.g. `App\Models\Admin`) |
| `causer_id` | ID of the admin or organizer who caused the action |
| `properties` | JSON — `old` and `new` values of changed attributes |
| `event` | Eloquent event: `created`, `updated`, `deleted` |
| `created_at` | Timestamp of the action |

### Audited Models (per unit)

| Unit | Model | What is logged |
|---|---|---|
| auth-system | `Organizer` | profile updates, ban, unban |
| admin-panel | `Event` (admin actions) | approved, rejected, taken_down |
| admin-panel | `CommissionConfig` | all changes — financial impact |
| admin-panel | `Payout` | status changes — money movement |
| organizer-panel | `Event` | created, updated |
| checkout-flow | `Order` | created, status changed |

### Implementation Pattern

Add `LogsActivity` trait to audited models. Only log attributes that matter — not timestamps.

```php
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class Organizer extends Authenticatable
{
    use LogsActivity;

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly(['name', 'organization_name', 'phone', 'website', 'bio', 'logo_path', 'status'])
            ->logOnlyDirty()           // only log attributes that actually changed
            ->dontSubmitEmptyLogs()    // skip if nothing changed
            ->useLogName('organizer');
    }
}
```

### Manual Audit for Business Events (ban, unban, approval, etc.)

For actions that are not simple CRUD (e.g. ban with reason, event takedown), log manually in the Service layer:

```php
activity()
    ->causedBy($admin)
    ->performedOn($organizer)
    ->withProperties(['reason' => $banReason])
    ->log('banned');
```

### Rules
- Never log passwords, tokens, or raw IP addresses in audit trail
- `causer` is always set — system actions use a dedicated system admin record
- Audit logs are append-only — never delete from `activity_log`
- Admin panel provides a read-only view of audit logs per organizer and per event

---

## Coding Standards

### Frontend Conventions

#### TypeScript
- Strict mode enabled — no `any` without an explanatory `// reason:` comment
- All API response shapes defined in `types/index.ts`
- `interface` for object shapes, `type` for unions and primitives
- All props explicitly typed — no implicit prop types

#### Components
- One component per file — always
- Filename matches component name exactly (`EventCard.tsx` not `event-card.tsx`)
- Functional components only — no class components
- Server Components by default; `"use client"` only when needed (`useState`, event handlers, browser APIs)
- Props destructured at the function signature
- Components over 200 lines get split into sub-components

#### Naming
| Item | Convention | Example |
|---|---|---|
| React components | PascalCase | `EventCard`, `CheckoutForm` |
| Hooks | camelCase + `use` prefix | `useEventData`, `useOrderStatus` |
| Utility functions | camelCase | `formatPrice`, `generateQR` |
| Constants | SCREAMING_SNAKE_CASE | `MAX_TICKETS_PER_ORDER = 10` |
| Types & Interfaces | PascalCase | `EventData`, `ApiResponse<T>` |
| URL slugs | kebab-case, lowercase | `/events/dhaka-startup-summit-2026` |
| CSS variables | kebab-case | `--color-primary` |

#### Styling (Tailwind CSS v4)
- Tailwind utility classes only — no custom CSS files except for CSS variable definitions
- No inline `style={{}}` except for dynamically computed values
- No `!important` — ever
- All brand colors via CSS variables — never hardcode hex values
- Mobile-first — base styles for mobile, `md:` and `lg:` to scale up

#### Data Fetching
| Context | Method |
|---|---|
| Public pages (events list, event detail) | Next.js Server Component `fetch()` with `next: { revalidate: N }` |
| Organizer panel | TanStack Query via Axios (`useQuery`, `useMutation`) |
| Admin panel | TanStack Query via Axios (`useQuery`, `useMutation`) |
| Form submissions (checkout, contact) | Client-side Axios POST in event handler |

#### State Management
- `useState` for local UI state only
- React Hook Form for all forms
- TanStack Query for all server data in client panels
- No global state manager (no Redux, no Zustand) — not needed for MVP-1

#### Auth Token Handling
- JWT stored in `httpOnly` cookie — never `localStorage`
- Two mandatory protection layers:
  - Next.js `middleware.ts` — protects `/organizer/*` and `/admin/*` routes
  - Laravel middleware — every protected API route validates JWT server-side
- On 401 response: clear cookie → redirect to login

#### Error Handling
- Every `async/await` block in a `try/catch`
- User-facing errors: human-readable message — never raw error objects
- Form errors: inline below the field via React Hook Form — never `window.alert()`

---

### Backend Conventions

#### Laravel Structure
- Controllers under `App\Http\Controllers\Api\V1\` — versioned from day one
- Separate namespaces: `Public\` (no auth) and `Admin\`, `Organizer\` (JWT required)
- Always transform Eloquent models through API Resources — never return raw models
- FormRequest classes for all input validation — never validate in controllers
- Services for business logic — controllers are thin (receive request, call service, return resource)

#### API Response Envelope
All responses use this consistent structure — no exceptions:
```json
{ "data": {}, "message": "Success", "error": null }
{ "data": [], "meta": { "total": 10, "page": 1, "per_page": 20, "last_page": 1 }, "message": "Success", "error": null }
{ "data": null, "message": "Validation failed", "error": { "field": ["Message"] } }
```

#### Auth
- Laravel Sanctum for API token auth
- All `/api/v1/organizer/*` and `/api/v1/admin/*` routes behind `auth:sanctum` middleware
- Public routes: no middleware
- Token TTL: 2 hours

#### File Storage (Cloudflare R2)
- Store relative path only in DB: `events/banners/filename.webp`
- Construct full URL in API Resource via R2 public URL
- Accepted formats: JPG, PNG, WebP — validate MIME type in FormRequest
- Storage paths:
  - `events/banners/` — event banner images
  - `events/thumbnails/` — event thumbnail images
  - `organizers/logos/` — organizer profile logos

#### Security
- Rate limiting: `throttle:5,1` on most public POST routes (checkout, contact); exceptions: `throttle:10,1` on register (higher volume expected), `throttle:3,60` on forgot-password (strict — one request per 60 minutes)
- IP addresses: SHA-256 hashed before storing — never raw
- File uploads: MIME type validated — no executables
- CORS: allow `localhost:3000` in dev; same domain in production (no CORS needed)

---

### Database Conventions

| Rule | Convention | Example |
|---|---|---|
| Table names | `snake_case`, plural | `events`, `ticket_tiers`, `order_items` |
| Column names | `snake_case` | `sale_start_date`, `is_active` |
| Primary keys | `id` — bigint, auto-increment | |
| Timestamps | Always present | `created_at`, `updated_at` |
| Soft deletes | `deleted_at` for records that must be preserved | events, orders, organizers |
| Booleans | `is_` prefix | `is_active`, `is_featured` |
| Foreign keys | `{singular_table}_id` | `event_id`, `organizer_id` |
| Ordering | `display_order` integer column where applicable | lower = shown first |
| Enums | `VARCHAR` with application-level validation | `status`: `draft`, `pending`, `approved`, `live`, `ended` |

---

## Folder Structure

### mentopass-frontend/

```
mentopass-frontend/
├── CLAUDE.md
├── app/
│   ├── layout.tsx                        ← Root layout (fonts, global CSS only)
│   │
│   ├── (public)/                         ← Public route group (no auth)
│   │   ├── layout.tsx                    ← Navbar + Footer + analytics
│   │   ├── page.tsx                      ← / (Home)
│   │   ├── events/
│   │   │   ├── page.tsx                  ← /events (listing)
│   │   │   └── [slug]/
│   │   │       └── page.tsx              ← /events/[slug] (detail)
│   │   └── contact/
│   │       └── page.tsx                  ← /contact
│   │
│   ├── checkout/                         ← Checkout flow (no auth, no nav)
│   │   └── [eventSlug]/
│   │       └── page.tsx                  ← /checkout/[eventSlug]
│   │
│   ├── organizer/                        ← Organizer panel (JWT protected)
│   │   ├── layout.tsx                    ← Organizer shell: sidebar + header
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── register/
│   │   │   └── page.tsx
│   │   ├── forgot-password/
│   │   │   └── page.tsx
│   │   ├── reset-password/
│   │   │   └── page.tsx
│   │   └── dashboard/
│   │       ├── page.tsx                  ← Overview + stats
│   │       ├── events/
│   │       │   ├── page.tsx              ← Events list
│   │       │   ├── create/
│   │       │   │   └── page.tsx          ← 6-step creation wizard
│   │       │   └── [id]/
│   │       │       ├── edit/
│   │       │       │   └── page.tsx
│   │       │       └── attendees/
│   │       │           └── page.tsx
│   │       ├── payouts/
│   │       │   └── page.tsx
│   │       └── profile/
│   │           └── page.tsx
│   │
│   ├── admin/                            ← Admin panel (JWT protected)
│   │   ├── layout.tsx                    ← Admin shell: sidebar + header
│   │   ├── login/
│   │   │   └── page.tsx
│   │   └── dashboard/
│   │       ├── page.tsx                  ← Overview + analytics
│   │       ├── organizers/
│   │       │   └── page.tsx
│   │       ├── events/
│   │       │   └── page.tsx
│   │       ├── categories/
│   │       │   └── page.tsx
│   │       ├── commission/
│   │       │   └── page.tsx
│   │       ├── payouts/
│   │       │   └── page.tsx
│   │       └── contacts/
│   │           └── page.tsx
│   │
│   └── api/                              ← Next.js Route Handlers (internal only)
│       └── auth/
│           ├── set-token/route.ts
│           ├── get-token/route.ts
│           └── clear-token/route.ts
│
├── components/
│   ├── ui/                               ← Primitive shared components
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Badge.tsx
│   │   ├── Modal.tsx
│   │   ├── Spinner.tsx
│   │   ├── ConfirmDialog.tsx
│   │   └── RichTextEditor.tsx
│   ├── public/                           ← Public website components
│   │   ├── layout/
│   │   │   ├── Navbar.tsx
│   │   │   └── Footer.tsx
│   │   ├── home/
│   │   ├── events/
│   │   └── contact/
│   ├── checkout/                         ← Checkout flow components
│   ├── organizer/                        ← Organizer panel components
│   │   ├── layout/
│   │   │   ├── OrganizerSidebar.tsx
│   │   │   └── OrganizerHeader.tsx
│   │   ├── events/
│   │   └── dashboard/
│   └── admin/                            ← Admin panel components
│       ├── layout/
│       │   ├── AdminSidebar.tsx
│       │   └── AdminHeader.tsx
│       └── shared/
│
├── lib/
│   ├── api.ts                            ← Axios instance — public pages (no auth)
│   ├── organizer-api.ts                  ← Axios instance — organizer panel (JWT)
│   ├── admin-api.ts                      ← Axios instance — admin panel (JWT)
│   └── utils.ts                          ← formatPrice(), cn(), formatDate() etc.
│
├── middleware.ts                         ← Protects /organizer/* and /admin/*
│
├── types/
│   └── index.ts                          ← All shared TypeScript interfaces
│
├── public/
│   └── assets/
│       ├── logo-light.png
│       └── logo-dark.png
│
├── .env.local                            ← NEVER commit
├── .env.example
└── next.config.ts
```

---

### mentopass-backend/

```
mentopass-backend/
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   └── Api/
│   │   │       └── V1/
│   │   │           ├── Public/
│   │   │           │   ├── EventController.php
│   │   │           │   ├── CategoryController.php
│   │   │           │   └── ContactController.php
│   │   │           ├── Checkout/
│   │   │           │   ├── OrderController.php
│   │   │           │   └── PaymentController.php
│   │   │           ├── Organizer/
│   │   │           │   ├── AuthController.php
│   │   │           │   ├── EventController.php
│   │   │           │   ├── TicketTierController.php
│   │   │           │   ├── DashboardController.php
│   │   │           │   └── PayoutController.php
│   │   │           └── Admin/
│   │   │               ├── AuthController.php
│   │   │               ├── OrganizerController.php
│   │   │               ├── EventController.php
│   │   │               ├── CategoryController.php
│   │   │               ├── CommissionController.php
│   │   │               ├── PayoutController.php
│   │   │               ├── AnalyticsController.php
│   │   │               └── ContactController.php
│   │   ├── Requests/                     ← FormRequest validation classes
│   │   └── Resources/                    ← API Resource transformers
│   ├── Models/
│   │   ├── Organizer.php                 ← Organizer accounts (auth + profile)
│   │   ├── Admin.php
│   │   ├── Event.php
│   │   ├── TicketTier.php
│   │   ├── Order.php
│   │   ├── OrderItem.php
│   │   ├── Category.php
│   │   ├── CommissionConfig.php
│   │   ├── Payout.php
│   │   └── ContactMessage.php
│   └── Services/
│       ├── AuthService.php
│       ├── EventService.php
│       ├── OrderService.php
│       ├── PaymentService.php
│       ├── CommissionService.php
│       ├── PayoutService.php
│       ├── EmailService.php
│       └── StorageService.php
│
├── database/
│   ├── migrations/
│   └── seeders/
│       └── DatabaseSeeder.php
│
├── routes/
│   └── api.php
│
├── .env                                  ← NEVER commit
└── .env.example
```

---

## Testing Strategy — Strategic Testing

### Approach
**Write tests only where the cost of a silent bug exceeds the cost of writing the test.**

Pure TDD (tests-first for everything) doubles development time on standard CRUD endpoints
where Laravel's router, Eloquent, and API Resources handle correctness automatically.
Strategic Testing targets the code that genuinely needs a safety net:
complex business rules, financial calculations, and security-critical flows.

```
Decision rule:
  If the logic has multiple conditions, financial impact, or security implications → write a test.
  If it is standard Laravel CRUD with no special rules → test manually in Postman, move on.
```

### Tools

| Tool | Purpose |
|---|---|
| PHPUnit | Test runner — built into Laravel 13 |
| Laravel `RefreshDatabase` | Resets DB to clean state before each test class |
| Laravel HTTP Testing | `$this->postJson()`, `$this->getJson()` — tests full request/response cycle |
| Laravel Model Factories | Generate realistic test data |
| Laravel `Mail::fake()` | Assert emails sent without actually sending |
| Laravel `Storage::fake()` | Assert file uploads without touching R2 |
| Laravel `Queue::fake()` | Assert jobs dispatched without running them |

### Test Database
- Engine: **PostgreSQL** (`mentopass_test`) — matches production exactly
- Strategy: `RefreshDatabase` trait — migrations re-run before each test class
- BCRYPT_ROUNDS: 4 in test env — bcrypt is intentionally slow; 4 rounds keeps tests fast

### Test Structure

```
tests/
├── Unit/
│   └── Services/              ← Service method logic in isolation (commission, payout math)
│       ├── CommissionServiceTest.php
│       └── OrderServiceTest.php
└── Feature/
    ├── Auth/                  ← Full HTTP request → response cycle
    │   ├── OrganizerRegisterTest.php
    │   ├── OrganizerLoginTest.php
    │   ├── OrganizerLogoutTest.php
    │   ├── ForgotPasswordTest.php
    │   ├── ResetPasswordTest.php
    │   └── AdminLoginTest.php
    ├── Organizer/
    │   └── BanUnbanTest.php
    ├── Public/
    │   └── TicketReservationTest.php
    └── Checkout/
        └── OrderFlowTest.php
```

### Naming Convention

```php
// Feature test — describes the HTTP scenario in plain English
class OrganizerLoginTest extends TestCase
{
    use RefreshDatabase;

    public function test_organizer_can_login_with_valid_credentials(): void {}
    public function test_login_fails_with_wrong_password(): void {}
    public function test_login_fails_when_organizer_is_banned(): void {}
    public function test_login_rate_limited_after_five_attempts(): void {}
    public function test_login_never_reveals_ban_status_in_error_message(): void {}
}

// Unit test — describes the service method behaviour in isolation
class CommissionServiceTest extends TestCase
{
    public function test_per_event_rate_takes_precedence_over_global_rate(): void {}
    public function test_commission_locked_at_order_creation_time(): void {}
}
```

### What Gets a Test vs What Does Not

| Category | Test? | Reason |
|---|---|---|
| Auth flows (register, login, logout, reset) | Yes | Security — enumeration, rate limiting, token revocation |
| Ban / unban flow | Yes | Account integrity — events must stay deactivated after unban |
| Ticket reservation (hold + release) | Yes | Race condition — SELECT FOR UPDATE — oversell prevention |
| Commission calculation | Yes | Financial — wrong rate = wrong organizer payout |
| Payout calculation | Yes | Financial — money movement |
| Order completion flow | Yes | Core business transaction — must be airtight |
| Password reset (TTL, single-use) | Yes | Security — token must expire and be consumed |
| Standard CRUD (categories, tiers, profile update) | No | Laravel handles it; Postman confirms it |
| Event listing / pagination | No | No business logic — framework responsibility |
| Admin event approval / rejection | No | Simple status update — confirmed manually |

### Workflow for Tested Code

```
1. Implement the feature (migration → model → service → controller → route)
2. Manually verify it works in Postman
3. Write tests covering: happy path + all failure cases
4. Run suite — all GREEN before moving on
5. Refactor if needed — re-run to confirm GREEN
```

### What is NOT Tested (Frontend)

TypeScript strict mode + Zod schema validation catches most frontend bugs at compile time.
No Jest or Playwright for MVP-1 — cost exceeds value for solo developer at this stage.
Frontend is validated manually during development against the running API.

### Running Tests

```bash
# Run all tests
php artisan test

# Run a specific suite
php artisan test --testsuite=Feature
php artisan test --testsuite=Unit

# Run a specific file
php artisan test tests/Feature/Auth/OrganizerLoginTest.php

# Run with coverage report (requires Xdebug)
php artisan test --coverage
```

---

## Scalability & Index Strategy

### Architecture Scalability Position

| Concern | MVP-1 State | Upgrade Path | Code Change Required |
|---|---|---|---|
| File serving | Cloudflare R2 + CDN | Already scaled | None |
| Email | Resend (external) | Already scaled | None |
| Queue driver | Database | Change to Redis | `.env` only |
| Cache driver | Database | Change to Redis | `.env` only |
| App servers | Single VPS | Add load balancer | None — JWT is stateless |
| Database | Single PostgreSQL | Add read replica | `.env` only (Laravel read/write config) |
| Public page load | Next.js ISR | Already scaled | None |

### Critical: Ticket Reservation Race Condition

When multiple users simultaneously attempt to buy the last available tickets, the system must prevent overselling. **Required in `OrderService` (Unit 5):**

```sql
BEGIN;
SELECT * FROM ticket_tiers WHERE id = ? FOR UPDATE;  ← row-level lock
-- check tickets_remaining >= requested_quantity
-- if yes: decrement, create reservation
-- if no: rollback, return sold-out error
COMMIT;
```

Laravel implementation: `DB::transaction()` + `lockForUpdate()` on the `TicketTier` query.

### Database Index Strategy

Every migration must define indexes at creation time. Adding indexes later on a large table is expensive.

#### Index Rules

| Rule | Detail |
|---|---|
| Every foreign key | Gets an index — Laravel `foreignId()` does this automatically |
| Every status/enum column used in WHERE | Gets an index |
| Every column used in ORDER BY on large tables | Gets an index |
| Composite index | When two columns are always queried together |
| Unique constraint | Doubles as an index — no need to add a separate one |

#### Required Indexes Per Table

| Table | Column(s) | Type | Reason |
|---|---|---|---|
| `organizers` | `email` | UNIQUE | Login lookup |
| `organizers` | `status` | INDEX | Ban check on every login, admin filter |
| `admins` | `email` | UNIQUE | Login lookup |
| `events` | `slug` | UNIQUE | Public URL lookup |
| `events` | `status` | INDEX | Listing page filter — most common query |
| `events` | `category_id` | INDEX | Category filter on listing page |
| `events` | `organizer_id` | INDEX | Organizer dashboard — "my events" |
| `events` | `event_date` | INDEX | Default sort on listing page |
| `events` | `is_featured` | INDEX | Home page featured events query |
| `events` | `(status, event_date)` | COMPOSITE | Listing page: filter by status + sort by date |
| `ticket_tiers` | `event_id` | INDEX | Tickets for a given event |
| `ticket_tiers` | `status` | INDEX | Available tiers filter |
| `orders` | `organizer_id` | INDEX | Organizer dashboard revenue queries |
| `orders` | `status` | INDEX | Confirmed orders filter |
| `orders` | `created_at` | INDEX | Date range queries in analytics |
| `orders` | `event_id` | INDEX | Orders per event |
| `orders` | `(organizer_id, status)` | COMPOSITE | Dashboard: confirmed orders for organizer |
| `order_items` | `order_id` | INDEX | Items for a given order |
| `order_items` | `ticket_tier_id` | INDEX | Tier sales count |
| `payouts` | `organizer_id` | INDEX | Organizer payout history |
| `payouts` | `status` | INDEX | Admin payout queue filter |
| `categories` | `is_active` | INDEX | Active categories for listing filter |
| `personal_access_tokens` | `(tokenable_type, tokenable_id)` | COMPOSITE | Sanctum token lookup — already created by package |
| `activity_log` | `(subject_type, subject_id)` | COMPOSITE | Audit log lookup per entity — already created by package |

### ISR Revalidation Strategy (Public Pages)

| Page | Revalidate | Reason |
|---|---|---|
| Home page (featured events) | 60s | Events change infrequently |
| Events listing | 60s | New events added occasionally |
| Event detail | 30s | Ticket availability updates matter |
| Categories | 300s | Rarely changes |

---

## Responsive Design

### Breakpoints

Tailwind CSS v4 default breakpoints — mobile-first (base = mobile, scale up):

| Breakpoint | Tailwind prefix | Min-width | Notes |
|---|---|---|---|
| Mobile | *(base)* | 0px | All base styles target mobile — this is the starting point |
| Tablet | `md:` | 768px | 2-column layouts, sidebar collapses |
| Desktop | `lg:` | 1024px | 3-column layouts, fixed sidebars |
| Wide | `xl:` | 1280px | Max-width container centered — no layout change |

### Page-by-Page Layout Rules

| Area | Mobile | Tablet (`md:`) | Desktop (`lg:`) |
|---|---|---|---|
| Event listing grid | 1 column | 2 columns | 3 columns |
| Home featured events | 1 column | 2 columns | 4 columns |
| Event detail — tickets panel | Stacked below event info | Stacked below | Sticky right panel |
| Checkout form | Full width, stacked | Full width | Centered, `max-w-lg` |
| Organizer dashboard sidebar | Hidden — hamburger menu | Hidden — hamburger menu | Fixed left sidebar |
| Admin panel sidebar | Hidden — hamburger menu | Hidden — hamburger menu | Fixed left sidebar |
| Navbar | Hamburger + drawer | Hamburger + drawer | Full horizontal nav |

### Standard Container Pattern

Every page uses this wrapper — never deviate:

```tsx
<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
  {/* page content */}
</div>
```

### Rules

- **Mobile-first always** — write base styles for mobile, add `md:` and `lg:` to scale up. Never write desktop-first styles.
- **Tailwind utility classes only** — no custom CSS files for layout. No `style={{}}` for responsive behavior.
- **No `dark:` variants** — dark mode is out of scope for MVP-1.
- **No `!important`** — ever.
- **Touch targets** — all buttons and links minimum `44×44px` tap target on mobile.
- **Tables on mobile** — organizer dashboard and admin tables use horizontal scroll (`overflow-x-auto`) on mobile, not collapsed cards.
- **Images** — always use `next/image` with `fill` or explicit `width`/`height`. Never raw `<img>` tags.

---

## Environment Variables

### mentopass-frontend/.env.local
```bash
# API
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1   # dev: localhost:8000 | prod: https://mentopass.mentogrid.com/api/v1

# Site
NEXT_PUBLIC_SITE_URL=http://localhost:3001          # dev | prod: https://mentopass.mentogrid.com
```

### mentopass-backend/.env
```bash
APP_NAME=MentoPass
APP_ENV=local
APP_URL=https://mentopass.mentogrid.com
FRONTEND_URL=http://localhost:3001        # local dev CORS origin

DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=mentopass
DB_USERNAME=mentopass_user
DB_PASSWORD=

# Cloudflare R2
FILESYSTEM_DISK=local
# Development: use local disk. Production: change to 'r2' and fill credentials below.
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_DEFAULT_REGION=auto
R2_BUCKET=mentopass
R2_URL=                                   # R2 public bucket URL

# Resend
MAIL_MAILER=resend
RESEND_API_KEY=
MAIL_FROM_ADDRESS=noreply@mentopass.com
MAIL_FROM_NAME=MentoPass

# Sanctum
SANCTUM_STATEFUL_DOMAINS=localhost:3001   # local dev only (MentoPass Next.js runs on 3001)
FRONTEND_URL=http://localhost:3001        # Used by password reset email link builder

# Payment Gateway (TBD)
PAYMENT_GATEWAY_KEY=
PAYMENT_GATEWAY_SECRET=
PAYMENT_GATEWAY_URL=

# Ticket reservation hold
RESERVATION_HOLD_MINUTES=10
```
