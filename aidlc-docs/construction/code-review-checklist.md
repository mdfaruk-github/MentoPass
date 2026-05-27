# Code Review Checklist — MentoPass Construction Phase

> Run this checklist after completing each unit before marking it done.
> Every item must be checked. Failures must be fixed before moving to the next unit.

---

## How to Use

After finishing a unit's code:
1. Read through this checklist top to bottom.
2. For each item, check the actual files — do not rely on memory.
3. Mark ✅ pass, ❌ fail, or N/A where the item does not apply.
4. Fix all ❌ items before proceeding.

---

## Section 1 — Security

### Authentication & Authorization
- [ ] Every protected route has the correct middleware (`auth:organizer` or `auth:admin`) — never skip one
- [ ] Admin routes never accidentally use `auth:organizer` and vice versa
- [ ] No route is accidentally public that should be protected
- [ ] Token creation always sets expiry (`expiresAt` via `createToken()` + `sanctum.expiration`)
- [ ] Old tokens are revoked on new login (`currentAccessToken()->tokenable->tokens()->delete()`)
- [ ] Logout deletes only the current token, not all tokens (unless intentional)
- [ ] Password reset deletes all tokens after success (force re-login)

### Input & Validation
- [ ] Every POST/PUT route has a FormRequest — no raw `$request->input()` for user data
- [ ] `prepareForValidation()` normalizes email (lowercase + trim) in every FormRequest that accepts email
- [ ] File uploads validate MIME type explicitly (no extension-only checks)
- [ ] File uploads reject executables (`.php`, `.exe`, `.sh`) via `mimes:` rule
- [ ] No raw SQL queries — all queries use Eloquent or query builder with parameter binding
- [ ] No user input concatenated directly into queries

### Data Handling
- [ ] Passwords are never stored plain — `'password' => 'hashed'` cast on every authenticatable model
- [ ] Passwords are never returned in API responses — `makeHidden(['password'])` or excluded from Resource
- [ ] IP addresses are SHA-256 hashed before DB insert — never raw
- [ ] Tokens are never returned after their first creation response (no re-exposure)
- [ ] `httpOnly` cookie set on login response — not JavaScript-accessible

### Information Disclosure
- [ ] Auth failure messages are identical for "wrong password" and "user not found" (enumeration prevention)
- [ ] Forgot-password always returns the same success message regardless of whether email exists
- [ ] Stack traces never appear in API responses in production (`APP_DEBUG=false` in prod `.env.example`)
- [ ] No `dd()`, `dump()`, `var_dump()`, or `ray()` calls in committed code

---

## Section 2 — Laravel Backend Conventions

### Models
- [ ] Every authenticatable model has `HasApiTokens` trait
- [ ] Every model that can be soft-deleted has `SoftDeletes` trait
- [ ] `$fillable` includes all fields that are mass-assigned — no silent failures
- [ ] `casts()` method defines types for booleans, dates, enums, and hashed fields
- [ ] No business logic inside models — models hold data shape, not workflow
- [ ] `LogsActivity` added where audit trail is required per domain-entities spec
- [ ] No raw `DB::table()` when an Eloquent model exists for that table

### Controllers
- [ ] Controllers are thin — no business logic, only delegate to Service
- [ ] Every controller method has a single responsibility
- [ ] All responses use the standard envelope: `{ data, message, error }`
- [ ] No `response()->json($model)` — always use an API Resource
- [ ] HTTP status codes are correct: 200 (ok), 201 (created), 204 (no content), 400 (bad request), 401 (unauth), 403 (forbidden), 404 (not found), 422 (validation), 429 (rate limit), 500 (server error)
- [ ] Constructor-inject the Service — never instantiate inside method body

### Services
- [ ] All business logic lives in Services, not Controllers or Models
- [ ] Service methods have a single responsibility
- [ ] Auth events logged to the `auth` channel (register, login, logout, ban, reset)
- [ ] Services do not know about HTTP — no `request()` or `response()` inside a Service
- [ ] Services throw exceptions or return data — they do not call `response()->json()`

### FormRequests
- [ ] Every FormRequest has `authorize(): bool` — return `true` for public, guard check for protected
- [ ] `prepareForValidation()` used for normalization — not inside the controller
- [ ] Rules are arrays `['required', 'email']` — not pipe strings `'required|email'`
- [ ] `max:255` on all string fields that map to `VARCHAR(255)` DB columns
- [ ] `confirmed` rule used for password — never manually compare in service
- [ ] File upload rules include: `file`, `mimes:jpg,jpeg,png,webp`, `max:2048` (or spec'd limit)

### API Resources
- [ ] Every model returned in a response goes through an API Resource
- [ ] Resources never return the `password` field
- [ ] File paths return full URL (`asset('storage/' . $this->logo_path)`) — never raw relative path
- [ ] Collection responses include pagination meta when paginated
- [ ] Nullable fields return `null` explicitly — not omitted from the array

### Routes
- [ ] All routes are under `v1` prefix
- [ ] Rate limiting applied to all public POST routes (registration, login, forgot-password)
- [ ] Protected routes are inside `middleware('auth:organizer')` or `middleware('auth:admin')` group — not per-route
- [ ] Route names follow `{guard}.{resource}.{action}` convention if named
- [ ] No unused routes left in the file

### Migrations
- [ ] Every migration is reversible — `down()` method correctly undoes `up()`
- [ ] Foreign keys have `onDelete('cascade')` or `onDelete('restrict')` explicitly set
- [ ] Indexes added on columns used in `WHERE` clauses (status, foreign keys, slugs)
- [ ] `softDeletes()` added where spec requires data preservation on deactivation
- [ ] Boolean columns use `is_` prefix convention
- [ ] `display_order` column added where ordered lists are needed

---

## Section 3 — Next.js Frontend Conventions

### TypeScript
- [ ] No `any` without an explanatory `// reason:` comment
- [ ] All API response shapes are defined in `types/index.ts` — no inline anonymous types
- [ ] All props are explicitly typed — no implicit `{}` or untyped destructuring
- [ ] `interface` for object shapes, `type` for unions/primitives/intersections
- [ ] `strict: true` in `tsconfig.json` — no suppressions

### Components
- [ ] `"use client"` directive only when genuinely needed (state, event handlers, browser APIs)
- [ ] Server Components used for all data-fetching pages (public pages, ISR)
- [ ] One component per file, filename matches component name exactly (PascalCase)
- [ ] No class components — functional only
- [ ] Props destructured at function signature, not inside the body
- [ ] Components over 200 lines split into sub-components
- [ ] No business logic inside components — extract to `lib/`
- [ ] No hardcoded hex colors — always CSS variables (`var(--color-primary)`) or Tailwind tokens

### Forms
- [ ] All forms use React Hook Form + Zod schema
- [ ] Every email field has `.transform(v => v.toLowerCase().trim())` in the Zod schema
- [ ] `applyServerErrors<T>()` called in every form's catch block to map API 422 errors
- [ ] Top-level form errors (non-field: 401, 429, 500) shown as a form-level message
- [ ] `isSubmitting` from React Hook Form used to disable submit button during request
- [ ] No `window.alert()` for any user-facing error — inline messages only
- [ ] Form submit calls `e.preventDefault()` via React Hook Form `handleSubmit()`

### API Calls
- [ ] Public pages use `lib/api.ts` (no auth headers)
- [ ] Organizer pages use `lib/organizer-api.ts` (reads `sanctum_token` cookie)
- [ ] Admin pages use `lib/admin-api.ts` (reads `admin_token` cookie)
- [ ] No direct `fetch()` calls from components — always go through the Axios instances in `lib/`
- [ ] 401 interceptor in authenticated Axios instances clears token and redirects to login
- [ ] Every `async/await` block is inside a `try/catch`

### Route Handlers (Next.js `/api/auth/*`)
- [ ] `set-token` stores cookie as `httpOnly`, `secure` in production, `sameSite: 'lax'`
- [ ] Cookie `maxAge` matches `sanctum.expiration` (7200 seconds = 120 minutes)
- [ ] `get-token` reads from cookies server-side — never from client JS
- [ ] `clear-token` deletes the correct cookie by guard name

### Middleware
- [ ] `middleware.ts` protects all `/organizer/dashboard/*` and `/admin/dashboard/*` routes
- [ ] Already-authenticated redirect works: visiting login page with token → redirect to dashboard
- [ ] `matcher` in `middleware.ts` config covers all protected and auth route patterns
- [ ] Middleware does not make outbound API calls — cookie check only (keeps it fast)

### Styling
- [ ] Mobile-first: base styles for mobile, `md:` and `lg:` for larger screens
- [ ] No inline `style={{}}` except for dynamically computed values
- [ ] No `!important` in any className
- [ ] Responsive layout matches the breakpoint spec in `shared-infrastructure.md`

---

## Section 4 — Code Quality

### Naming
- [ ] React components: PascalCase (`OrganizerLoginPage`, `AuthFormWrapper`)
- [ ] Hooks: camelCase + `use` prefix (`useOrganizerAuth`, `useEventList`)
- [ ] Utility functions: camelCase (`formatPrice`, `slugify`)
- [ ] Constants: SCREAMING_SNAKE_CASE (`MAX_FILE_SIZE_MB`)
- [ ] Laravel routes: kebab-case (`/api/v1/organizer/forgot-password`)
- [ ] DB columns: snake_case (`is_active`, `organization_name`)

### Hygiene
- [ ] No `console.log` in committed code
- [ ] No `dd()`, `dump()`, `ray()` in committed code
- [ ] No commented-out code blocks — use git history instead
- [ ] No unused imports in any file
- [ ] No unused variables (`_` prefix if intentionally unused)
- [ ] No magic numbers — named constants only

### DRY
- [ ] No duplicated validation logic — if two controllers share the same check, extract to Service or Policy
- [ ] No duplicated response envelope building — use a helper/trait if needed
- [ ] No duplicated Zod schema fragments — extract shared shapes to `lib/schemas.ts`
- [ ] No duplicated Axios call patterns — shared logic belongs in the Axios instance interceptors

### Documentation
- [ ] JSDoc comment on every function in `lib/` (one-line, explains the *why* not the *what*)
- [ ] Complex business rules have a comment referencing the BR number (e.g., `// BR-12: 10-minute hold`)
- [ ] No multi-paragraph docstrings — one line max

---

## Section 5 — Performance & Optimization

### Laravel
- [ ] N+1 query check: controller list endpoints use `with()` for eager loading related models
- [ ] Pagination used on all list endpoints — never return unbounded collections
- [ ] Heavy queries have relevant DB indexes (run `EXPLAIN` if unsure)
- [ ] No synchronous external HTTP calls inside a request lifecycle — queue them
- [ ] File uploads stored asynchronously if > 1MB

### Next.js
- [ ] Public data-fetching pages use `fetch()` with `next: { revalidate: N }` — not `useEffect`
- [ ] `next/image` used for all images — never raw `<img>` for content images
- [ ] `next/font` used for typography — no Google Fonts CDN link
- [ ] Below-the-fold images have `loading="lazy"` (default for `next/image`)
- [ ] No unused dependencies imported into client bundles

---

## Section 6 — Test Coverage (Strategic Testing)

> Only units in scope for strategic testing require this section.
> Units in scope: Auth, Reservation, Commission, Payout, Order Flow.

- [ ] Happy path test exists and passes
- [ ] Primary failure cases are tested (wrong credentials, duplicate email, expired token)
- [ ] Security boundaries tested (guard isolation: organizer token cannot access admin route)
- [ ] Rate limiting rules documented in test comments even if not asserted
- [ ] All tests run with `php artisan test` — zero failures, zero warnings
- [ ] Tests use `RefreshDatabase` — no test pollutes another
- [ ] No hardcoded IDs in tests — use factories
- [ ] Factory `$fillable` match between factory states and model — no silent null fields

---

## Section 7 — Configuration & Environment

- [ ] New env variables added to `.env.example` with placeholder values and a comment
- [ ] New env variables documented in `shared-infrastructure.md` environment section
- [ ] No secrets hardcoded anywhere — always `env('KEY')` or `process.env.KEY`
- [ ] `APP_DEBUG=false` in `.env.example` (safe production default)
- [ ] `FILESYSTEM_DISK=local` in `.env.example` for dev; R2 variables documented for production
- [ ] `phpunit.xml` updated if new env variables are needed during test runs

---

## Sign-Off

| Check | Status |
|---|---|
| All security items | ☐ |
| All Laravel convention items | ☐ |
| All Next.js convention items | ☐ |
| All code quality items | ☐ |
| All performance items | ☐ |
| All test coverage items (if in scope) | ☐ |
| All config items | ☐ |

> Unit is ready to close when all applicable items are checked and no ❌ remain.
