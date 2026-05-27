# Units of Work — MentoPass MVP-1

> Each unit is a self-contained, independently buildable vertical slice.
> One unit = frontend pages + backend services + database entities for one domain.

---

## Unit 1 — `auth-system`

**What it delivers:** All three user roles can log in, log out, and reset their password. All protected routes are secured.

| Layer | Scope |
|---|---|
| Frontend | Admin login page, Organizer login page, Organizer signup page, Forgot password page, Reset password page, Route protection middleware for /organizer/* and /admin/*, JWT cookie Route Handlers |
| Backend | AuthService, AdminService, OrganizerService (signup + status), JWT middleware/guards, Password reset token logic |
| Database | `admins` table, `organizers` table, `password_reset_tokens` table |
| Emails | Organizer approval, rejection, reinstatement, password reset |

---

## Unit 2 — `admin-panel`

**What it delivers:** Admin can manage organizers, moderate events, manage categories, configure commission, manage payouts, and view analytics. Depends on auth-system.

| Layer | Scope |
|---|---|
| Frontend | All admin dashboard pages — Organizers, Events, Categories, Commission, Payouts, Analytics |
| Backend | OrganizerService (management), EventService (moderation), CategoryService, CommissionService, PayoutService, AnalyticsService |
| Database | `categories` table, `commission_configs` table, `event_commission_overrides` table, `payouts` table, `organizer_status_history` table |
| Emails | Event approval, rejection, takedown, buyer takedown notification |

> **Why before organizer-panel:** Categories and commission config must exist before organizers can create events.

---

## Unit 3 — `organizer-panel`

**What it delivers:** Approved organizers can create, manage, and submit events. They can view their dashboard and attendee data. Depends on auth-system + admin-panel (categories must exist).

| Layer | Scope |
|---|---|
| Frontend | Organizer dashboard, My Events list, Event creation multi-step form, Organizer profile, Attendee list, CSV download |
| Backend | EventService (CRUD + submit), TicketTierService, StorageService, OrganizerService (profile update) |
| Database | `events` table, `ticket_tiers` table, `event_banners` (via StorageService) |
| Emails | None (events submitted — admin handles approval emails) |

---

## Unit 4 — `public-website`

**What it delivers:** Clients can browse the home page, events listing, event detail, and contact page. No purchasing yet. Depends on organizer-panel (events must exist to display).

| Layer | Scope |
|---|---|
| Frontend | Home page, Events listing page, Event detail page (display only — no checkout), Contact Us page |
| Backend | Public read-only endpoints — EventService.listEvents(), EventService.getEventBySlug(), CategoryService.listCategories(), TicketTierService.listTiers(), ContactService.saveMessage() |
| Database | No new tables — reads from existing tables |
| Emails | Contact auto-reply |

---

## Unit 5 — `checkout-flow`

**What it delivers:** Clients can purchase tickets, complete payment, receive a QR ticket by email, and view an order confirmation. Depends on public-website + organizer-panel (events and tiers must exist).

| Layer | Scope |
|---|---|
| Frontend | PurchaseModal, RegistrationForm, OrderSummary, PaymentMethodSelector, OrderConfirmationPage |
| Backend | OrderService, PaymentService, CommissionService.calculateCommission(), TicketTierService.reserveQuantity() / decrementQuantity(), PayoutService.creditBalance() |
| Database | `orders` table, `ticket_reservations` table, `payments` table |
| Emails | QR ticket delivery, order confirmation |
