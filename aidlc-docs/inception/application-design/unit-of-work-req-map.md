# Unit of Work — REQ Mapping

> Maps each approved requirement to its unit of work. Drives Construction phase planning.

---

| REQ | Requirement | Unit |
|---|---|---|
| REQ-005 | Organizer Auth & Profile | `auth-system` |
| REQ-001 | Home Page | `public-website` |
| REQ-002 | Events Listing Page | `public-website` |
| REQ-003 | Event Detail Page | `public-website` + `checkout-flow` |
| REQ-004 | Checkout & Payment Flow | `checkout-flow` |
| REQ-006 | Event Creation (Multi-step Form) | `organizer-panel` |
| REQ-007 | Organizer Dashboard | `organizer-panel` |
| REQ-008 | Admin — Organizer Management | `admin-panel` + `auth-system` |
| REQ-009 | Admin — Event Moderation | `admin-panel` |
| REQ-010 | Admin — Category Management | `admin-panel` |
| REQ-011 | Admin — Commission Configuration | `admin-panel` |
| REQ-012 | Admin — Payout Management | `admin-panel` + `checkout-flow` |
| REQ-013 | Admin — Basic Analytics | `admin-panel` |
| REQ-014 | Contact Us Page | `public-website` |

---

## Per-Unit REQ Coverage

### `auth-system`
- REQ-005 — Organizer Auth & Profile (login, signup, forgot password, JWT)
- REQ-008 (partial) — Admin login

### `admin-panel`
- REQ-008 — Admin Organizer Management
- REQ-009 — Admin Event Moderation
- REQ-010 — Admin Category Management
- REQ-011 — Admin Commission Configuration
- REQ-012 — Admin Payout Management
- REQ-013 — Admin Basic Analytics

### `organizer-panel`
- REQ-006 — Event Creation (Multi-step Form)
- REQ-007 — Organizer Dashboard

### `public-website`
- REQ-001 — Home Page
- REQ-002 — Events Listing Page
- REQ-003 (partial) — Event Detail Page (display sections only)
- REQ-014 — Contact Us Page

### `checkout-flow`
- REQ-003 (partial) — Event Detail Page (ticket purchase trigger)
- REQ-004 — Checkout & Payment Flow
- REQ-012 (partial) — Payout balance update on order confirmation
