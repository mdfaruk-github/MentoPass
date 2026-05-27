# REQ-002 — Events Listing Page

## Status
Priority: High | MVP-1 | Owner: Faruk | Status: Draft

---

## Overview

The Events Listing Page (`mentopass.com/events`) is the full catalogue of all approved active events on the platform. Visitors can search by keyword, filter by category and status, and browse paginated event cards. It is the primary discovery surface for clients looking for events to attend.

---

## User Journey

### Journey 1 — Direct Visit
1. Visitor navigates to `/events`
2. Sees full list of approved active events in a grid — no filters applied
3. Visitor types a keyword in the search bar — grid updates with matching events
4. Visitor clicks a category pill to narrow results
5. Visitor clicks a status filter (Live / Upcoming / Closed / Done) to narrow further
6. Visitor clicks an event card — navigates to `/events/{slug}`

### Journey 2 — Arriving from Home Page Category Pill
1. Visitor clicks a category pill on the Home Page
2. Lands on `/events?category={slug}` — category filter pre-applied
3. Matching events displayed, category pill shown as active
4. Visitor can further refine with keyword search or status filter

### Journey 3 — No Results
1. Visitor applies filters or searches a keyword that matches no events
2. A clear empty state message is shown — "No events found. Try a different search or category."
3. Visitor can reset filters to return to full listing

---

## Functional Requirements

### Page Layout
- FR-001: Display a page title and brief platform description at the top
- FR-002: Display search bar, category filter, and status filter in a sticky filter bar
- FR-003: Display events in a responsive card grid below the filter bar
- FR-004: Display total count of results — e.g. "Showing 24 events"

### Search
- FR-005: Keyword search bar filters events by title and venue in real time or on submit
- FR-006: Search is case-insensitive and supports partial matches
- FR-007: Search query is reflected in the URL as `?search={keyword}` for shareability

### Category Filter
- FR-008: Display all active categories as selectable pill filters
- FR-009: Only one category can be active at a time
- FR-010: Active category pill is visually distinguished (highlighted)
- FR-011: Selected category is reflected in the URL as `?category={slug}`
- FR-012: Selecting "All" or deselecting the active pill removes the category filter

### Status Filter
- FR-013: Display status options as selectable filter: All / Live / Upcoming / Closed / Done
- FR-014: Only one status can be active at a time
- FR-015: Selected status is reflected in the URL as `?status={value}`

### Event Card
- FR-016: Each card displays: banner image, event title, venue, date and time, starting price ("from ৳X"), status badge
- FR-017: Free events display "Free" as the price
- FR-018: Clicking a card navigates to `/events/{slug}`
- FR-019: Status badge is colour-coded — Live (green), Upcoming (blue), Closed (grey), Done (dark grey)

### Pagination
- FR-020: Events are paginated — default 12 cards per page
- FR-021: Pagination controls displayed at the bottom — Previous, page numbers, Next
- FR-022: Current page is reflected in the URL as `?page={n}`
- FR-023: Filters and search are preserved across page navigation

### Empty State
- FR-024: When no events match the filters, display a clear empty state message
- FR-025: Empty state includes a "Clear Filters" button that resets all filters

---

## Business Rules

- BR-001: Only events with status `approved` and `is_active = true` are shown
- BR-002: Starting price shown is the lowest price among all active ticket tiers for that event
- BR-003: If all ticket tiers are free (price = 0), card shows "Free"
- BR-004: Events are sorted by `event_date` ascending by default — soonest first
- BR-005: Search, category, and status filters are combinable — all active filters apply simultaneously
- BR-006: URL query parameters (`?search=`, `?category=`, `?status=`, `?page=`) must be shareable — loading the URL reproduces the same filtered view
- BR-007: Category pills only show categories that have at least one approved active event
- BR-008: `Done` events are visible in the listing (with Done badge) but cannot be purchased

---

## Acceptance Criteria

- [ ] All approved active events display in the grid on page load
- [ ] Keyword search filters results correctly — partial and case-insensitive match works
- [ ] Category filter pre-applies correctly when arriving from home page category pill
- [ ] Only one category and one status filter can be active at a time
- [ ] All active filters apply simultaneously and correctly
- [ ] URL reflects active search, category, status, and page parameters
- [ ] Loading a shared URL reproduces the same filtered view
- [ ] Event card shows banner, title, venue, date/time, correct price, status badge
- [ ] Free events show "Free" not "৳0"
- [ ] Pagination works and preserves filters across pages
- [ ] Empty state message and "Clear Filters" button appear when no results found
- [ ] Page is fully responsive — mobile, tablet, desktop
- [ ] Status badge colours are correct for each status

---

## Out of Scope — MVP-1

- Date range filter (filter events by date window)
- Price range filter
- Location / city filter
- Map view of events
- Sort options (e.g. sort by price, sort by popularity)
- Saved / bookmarked events
- Infinite scroll (pagination is used instead)
