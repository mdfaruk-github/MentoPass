# REQ-007 — Organizer Dashboard

## Status
Priority: High | MVP-1 | Owner: Faruk | Status: Updated (May 2026)

---

## Overview

The Organizer Dashboard is the central management area inside the Organizer Panel. It gives the organizer a high-level overview of their platform activity and provides per-event drill-down views showing registration counts, revenue, commission payable, and a full registration list. Organizers can export registrations as Excel for each event. The dashboard displays live data — not cached — since organizers need accurate, up-to-date information.

---

## User Journey

### Journey 1 — View Overall Dashboard
1. Organizer logs in and lands on `/organizer/dashboard`
2. Sees summary stats across all their events — total events, total registrations, total revenue
3. Sees a list of their events with per-event summary (status, date, venue, category)
4. Clicks "Stats" on an event card — navigates to that event's stats page

### Journey 2 — View Per-Event Stats & Registrations
1. Organizer clicks "Stats" from the event list
2. Lands on the per-event stats page (`/organizer/dashboard/events/[id]`)
3. Sees event-specific stat cards — Total Registered, Gross Revenue, Payable to MentoPass
4. Sees Ticket Tiers breakdown — per tier: price, sold, remaining, total received
5. Sees Registration list inline below Ticket Tiers — filterable by status
6. Approves or rejects pending registrations inline
7. Exports filtered registrations as Excel

---

## Functional Requirements

### Event List Page — Event Card Actions
- FR-001: Each event card has a bottom action bar with two pill buttons
- FR-002: "Stats" pill (dark slate) — always visible — navigates to per-event stats page
- FR-003: "Edit Event" pill (blue) — visible only when status is `pending` or `rejected`

### Per-Event Stats Page — Header
- FR-004: Show event title, status badge, date, venue
- FR-005: No "Registrations" button in header — registrations are embedded on the same page

### Per-Event Stats Page — Stat Cards (3 cards)
- FR-006: **Total Registered** — count of approved + confirmed registrations for this event
- FR-007: **Gross Revenue** — sum of `amount_paid` from approved + confirmed registrations
- FR-008: **Payable to MentoPass** — calculated from the global commission config:
  - If `commission_type = percentage`: `gross_revenue × (commission_value / 100)`
  - If `commission_type = fixed`: `commission_value × total_registered`
  - Sub-label shows the commission rate (e.g. "5% commission" or "৳5 per registration")

### Per-Event Stats Page — Ticket Tiers
- FR-009: List all ticket tiers for the event
- FR-010: Per tier show: tier name, price, sold count, remaining count, total amount received
- FR-011: Total amount received per tier = sum of `amount_paid` from approved/confirmed registrations for that tier

### Per-Event Stats Page — Registrations (inline)
- FR-012: Registration list rendered inline below Ticket Tiers — no separate page navigation required
- FR-013: Filter tabs: **All · Pending · Approved · Rejected** — "Confirmed" tab is excluded
- FR-014: Each tab shows count in brackets
- FR-015: Export Excel button in the Registrations section header
- FR-016: Export respects the active filter — exports only the currently visible filtered rows
- FR-017: Excel filename format: `[Event Title] - Registrations - [Filter] - [Date].xlsx`
- FR-018: Excel columns (in order):
  1. Name
  2. Email
  3. Phone
  4. Designation
  5. Organization
  6. Ticket Tier
  7. Status
  8. Payment Method
  9. Transaction No.
  10. Sender Number
  11. Bank Name
  12. Amount Paid (৳)
  13. Payment Date
  14. Registered At
- FR-019: Pending registrations show Approve and Reject buttons inline on their card
- FR-020: Approved / Rejected registrations show no action buttons

---

## Business Rules

- BR-001: Total Registered counts only `approved` and `confirmed` status registrations
- BR-002: Gross Revenue is the sum of `amount_paid` from approved + confirmed registrations only — pending registrations are excluded
- BR-003: Payable to MentoPass is calculated from the single active commission config record
- BR-004: Dashboard data is live — no ISR or long caching
- BR-005: Organizer can only see data for their own events — never another organizer's data
- BR-006: Excel export includes all rows matching the active filter — not paginated
- BR-007: If an event has no registrations — show empty state, not an error
- BR-008: Organizer can approve or reject only `pending` registrations

---

## Acceptance Criteria

- [ ] Event card bottom bar shows "Stats" (always) and "Edit Event" (pending/rejected only)
- [ ] Stats page shows 3 cards: Total Registered, Gross Revenue, Payable to MentoPass
- [ ] Payable to MentoPass shows correct commission amount and rate label
- [ ] Ticket tiers show sold, remaining, and total amount received per tier
- [ ] Registrations section is embedded inline below Ticket Tiers
- [ ] Filter tabs: All, Pending, Approved, Rejected (no Confirmed tab)
- [ ] Export Excel button exports only the filtered rows
- [ ] Excel file has correct 14 columns in the specified order
- [ ] Excel filename follows the `[Title] - Registrations - [Filter] - [Date].xlsx` format
- [ ] Approve/Reject buttons appear only on pending registrations
- [ ] Empty state shown when no registrations exist

---

## Out of Scope — MVP-1

- Charts or graphs for sales trends over time
- Revenue comparison across events
- Notification centre or alerts
- Ticket scanning / check-in management (MVP-2)
- Refund management from organizer side (MVP-2)
- Bulk registration actions
- Search/filter registrations by name or email
