# REQ-013 — Admin — Basic Analytics

## Status
Priority: Medium | MVP-1 | Owner: Faruk | Status: Draft

---

## Overview

The Admin Basic Analytics module gives the Platform Admin a high-level view of platform health and performance. It surfaces key metrics — total events, tickets sold, revenue collected, and commission earned — both platform-wide and broken down per event. This is a read-only dashboard of aggregated data intended for quick operational monitoring, not deep business intelligence.

---

## User Journey

### Journey 1 — View Platform Overview
1. Admin navigates to `/admin/dashboard/analytics`
2. Sees platform-wide summary cards — total events, total tickets sold, total revenue collected, total commission earned
3. Views the breakdown by event status — Live, Upcoming, Ended
4. Scrolls to the per-event breakdown table

### Journey 2 — Review Per-Event Breakdown
1. Admin views the per-event breakdown table
2. Sees each event with: event title, organizer, status, tickets sold, gross revenue, commission earned
3. Sorts the table by tickets sold or revenue to identify top-performing events
4. Clicks on an event row — navigates to that event's admin detail view (REQ-009)

---

## Functional Requirements

### Platform-Wide Summary Cards
- FR-001: Display total number of events — broken down by status: Live, Upcoming, Ended, Pending, Rejected
- FR-002: Display total tickets sold platform-wide (confirmed paid orders only)
- FR-003: Display total gross revenue collected platform-wide
- FR-004: Display total commission earned platform-wide
- FR-005: Summary cards show all-time totals by default

### Per-Event Breakdown Table
- FR-006: Display a paginated table of all events with columns: Event Title, Organizer, Category, Event Date, Status, Tickets Sold, Gross Revenue, Commission Earned
- FR-007: Table is sortable by Tickets Sold and Gross Revenue
- FR-008: Filter table by event status and category
- FR-009: Search table by event title or organizer name
- FR-010: Clicking an event row navigates to that event's admin detail view

---

## Business Rules

- BR-001: All figures include only confirmed paid orders — pending or failed payments are excluded
- BR-002: Free ticket orders count towards tickets sold but contribute ৳0 to revenue and commission figures
- BR-003: Analytics data reflects real-time database state — no scheduled aggregation jobs in MVP-1
- BR-004: Revenue and commission figures match exactly what is recorded in the orders and commission tables — no independent recalculation
- BR-005: Taken-down event data remains in analytics — events are never removed from historical counts

---

## Acceptance Criteria

- [ ] Summary cards show correct platform-wide totals for events, tickets, revenue, and commission
- [ ] Event count breakdown by status is correct
- [ ] Per-event table displays all events with correct figures
- [ ] Sorting by tickets sold and gross revenue works correctly
- [ ] Status and category filters work correctly on the table
- [ ] Free ticket orders counted in tickets sold but show ৳0 in revenue
- [ ] Taken-down events remain visible in the analytics table
- [ ] Clicking an event row navigates to the correct admin event detail page
- [ ] All figures match the order and commission records exactly

---

## Out of Scope — MVP-1

- Date range filtering (e.g. last 7 days, last 30 days, custom range)
- Revenue trends chart or graph visualisations
- Organizer performance leaderboard
- Export analytics data as CSV or PDF
- Cohort analysis or repeat buyer tracking
- Real-time dashboard with auto-refresh
