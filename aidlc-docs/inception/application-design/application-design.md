# Application Design — MentoPass MVP-1

---

## 1. System Overview

MentoPass is a three-sided platform with three distinct user roles operating across three separate panels — all served from a single domain.

```
mentopass.com
│
├── Public Website          → Clients (unauthenticated)
│   /                       → Home Page
│   /events                 → Events Listing
│   /events/[slug]          → Event Detail + Checkout
│   /contact                → Contact Us
│
├── Organizer Panel         → Event Organizers (JWT authenticated)
│   /organizer/login
│   /organizer/signup
│   /organizer/dashboard/*
│
└── Admin Panel             → Platform Admin (JWT authenticated)
    /admin/login
    /admin/dashboard/*
```

---

## 2. Frontend → Backend Communication

The frontend communicates with the backend exclusively via a versioned REST API:

```
Frontend (Next.js)                 Backend (API)
──────────────────                 ────────────────────────
Public pages        ──GET──►       /api/v1/public/*       (no auth)
Organizer panel     ──JWT──►       /api/v1/organizer/*    (organizer role)
Admin panel         ──JWT──►       /api/v1/admin/*        (admin role)
Checkout flow       ──POST──►      /api/v1/public/orders  (no auth — guest)
```

**JWT Storage:** httpOnly cookie — never localStorage.
**JWT attached:** via request interceptor on every organizer and admin API call.
**401 handling:** interceptor clears cookie and redirects to respective login page.

---

## 3. Auth Flow — Three Roles

```
Platform Admin
  Login → /api/v1/admin/login → JWT → httpOnly cookie
  Protected routes: /admin/dashboard/* (middleware + backend guard)
  Role: ADMIN

Event Organizer
  Signup → pending → admin approves → can login
  Login → /api/v1/organizer/login → JWT → httpOnly cookie
  Protected routes: /organizer/dashboard/* (middleware + backend guard)
  Role: ORGANIZER

Client (Participant)
  No account required — guest checkout
  Public routes only — no JWT
```

---

## 4. Data Ownership & Access Control

| Entity | Created By | Read By | Managed By |
|---|---|---|---|
| Events | Organizer | Public (approved only) | Organizer + Admin |
| Ticket Tiers | Organizer | Public | Organizer |
| Orders | Client (guest) | Organizer (own events) + Admin | Admin |
| Categories | Admin | Public + Organizer | Admin |
| Commission Config | Admin | System (order creation) | Admin |
| Payouts | System (auto) | Organizer (own) + Admin | Admin |
| Organizer Profiles | Organizer (signup) | Admin | Admin (status) |
| Contact Messages | Public | Admin | Admin |

---

## 5. Key Data Flows

### Event Lifecycle
```
Organizer creates event (draft)
    → submits for approval (pending)
    → Admin approves (approved / live)
    → Public can view and purchase
    → Event date passes (ended)
    → Admin can take down at any time (taken-down)
```

### Order & Payment Flow
```
Client clicks Buy Now
    → reservation hold created (10 min)
    → registration form submitted
    → payment gateway called
    → gateway callback received
    → order confirmed + commission recorded
    → payout balance updated for organizer
    → QR ticket email sent to client
```

### Payout Flow
```
Order confirmed → net amount added to organizer payout balance
    → admin reviews payout queue
    → admin transfers externally (bKash / bank)
    → admin marks payout as processing → completed
    → organizer sees updated payout status in dashboard
```

---

## 6. Panel Structure Summary

### Public Website
- Server-rendered (SEO critical)
- Read-only data fetched from public API endpoints
- Checkout flow is client-side (form interaction + payment redirect)

### Organizer Panel
- Fully client-side (live data, no caching)
- All requests authenticated via JWT interceptor
- Multi-step event creation form with draft auto-save

### Admin Panel
- Fully client-side (live data, no caching)
- All requests authenticated via JWT interceptor
- Full platform visibility — all organizers, all events
