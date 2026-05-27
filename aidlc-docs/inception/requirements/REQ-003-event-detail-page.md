# REQ-003 — Event Detail Page

## Status
Priority: High | MVP-1 | Owner: Faruk | Status: Draft

---

## Overview

The Event Detail Page (`mentopass.com/events/{slug}`) is a single scrollable page that presents everything a visitor needs to know about an event and enables them to purchase a ticket. It is structured with a sticky anchor navigation bar, a hero banner, event identity information, rich text description, and a ticket tier section with purchase capability. This is the highest-conversion page on the platform.

---

## User Journey

### Journey 1 — Visitor Browses and Purchases
1. Visitor arrives at `/events/{slug}` from an event card (home or listing page)
2. Full-width hero banner renders immediately
3. Event identity bar visible — title, venue, date, time, status badge, organizer info
4. Sticky anchor nav appears as visitor scrolls — "About · Tickets"
5. Visitor clicks "About" anchor — scrolls to event description section
6. Visitor reads rich text description (may include images, tables, YouTube embeds)
7. Visitor clicks "Tickets" anchor — scrolls to ticket tier section
8. Visitor reviews ticket tier cards — sees tier name, price, description, quantity remaining
9. Visitor clicks "Buy Now" on a tier — checkout flow begins (REQ-004)
10. On payment success — order confirmation shown, QR ticket emailed

### Journey 2 — Sold Out Tier
1. Visitor views ticket tier section
2. A tier with quantity = 0 shows "Sold Out!" button (red/muted, disabled)
3. Visitor can still purchase other available tiers if any exist

### Journey 3 — Deactivated or Non-existent Event
1. Visitor lands on a slug that is deactivated or does not exist
2. Server returns HTTP 404
3. Platform 404 page is shown

### Journey 4 — Sticky CTA while Scrolling
1. Visitor scrolls past the event identity bar
2. Sticky "Buy Ticket Now!" CTA button remains visible at all times
3. Clicking sticky CTA scrolls page to the ticket tier section

---

## Functional Requirements

### Hero Banner
- FR-001: Display full-width event banner image at the top of the page
- FR-002: Banner image is responsive — fills viewport width on all breakpoints
- FR-003: Organizer name and logo displayed on or directly below the hero banner

### Event Identity Bar
- FR-004: Display event title in large bold typography
- FR-005: Display venue, date, and time with appropriate icons
- FR-006: Display status badge — Live / Upcoming / Closed / Done
- FR-007: Display "Organized by" with organizer name and logo
- FR-008: Display sticky "Buy Ticket Now!" CTA button — visible throughout scroll

### Sticky Anchor Navigation
- FR-009: Sticky anchor nav bar sticks to top of viewport as user scrolls
- FR-010: Nav contains anchor links — "About" and "Tickets"
- FR-011: Clicking an anchor smoothly scrolls to the corresponding section
- FR-012: Active anchor is visually highlighted based on current scroll position

### Event Description (About Section)
- FR-013: Render organizer-written rich text — headings, bold, italic, bullets, numbered lists
- FR-014: Rich text supports embedded images, tables, and YouTube video embeds
- FR-015: Section is anchored with `id="about"` for anchor nav targeting

### Ticket Tier Section
- FR-016: Display section heading "Ticket Details & Price"
- FR-017: Display ticket tier cards in responsive grid — 3 columns desktop, 1 column mobile
- FR-018: Section is anchored with `id="tickets"` for anchor nav targeting
- FR-019: Each tier card displays:
  - Tier name
  - Price (৳ amount) — "Free" if price = 0
  - Optional tier description (rich text — bullets, mini schedule)
  - Optional sale window — "Sale ends: {date}" if end date is set
  - Quantity remaining indicator — e.g. "42 left"
  - "Buy Now" button (green) when available
  - "Sold Out!" button (red/muted, disabled) when quantity = 0
- FR-020: "Buy Now" button click opens the checkout flow (REQ-004)
- FR-021: Per-order quantity limit is enforced during checkout (defined per tier)

### Refund Policy
- FR-022: Display organizer's refund policy text below the ticket tier section

---

## Business Rules

- BR-001: A deactivated (`is_active = false`) or unapproved event returns HTTP 404 — not a blank page
- BR-002: Event slug is immutable after first publish — it never changes
- BR-003: A tier with `quantity_remaining = 0` shows "Sold Out!" — Buy Now button is disabled
- BR-004: If current date is before a tier's `sale_start_date` — tier shows "Sale not started", Buy Now disabled
- BR-005: If current date is after a tier's `sale_end_date` — tier shows "Sale ended", Buy Now disabled
- BR-006: If ALL tiers are sold out or closed — sticky CTA changes to "Sold Out" state, remains visible but disabled
- BR-007: Free tier (price = 0) displays "Free" — never "৳0"
- BR-008: Organizer logo in identity bar is the logo uploaded during organizer signup
- BR-009: Events with status "Done" are still accessible for reference — all Buy Now buttons are disabled

---

## Acceptance Criteria

- [ ] Hero banner renders full-width on all breakpoints
- [ ] Event title, venue, date, time, status badge, and organizer info all display correctly
- [ ] Sticky "Buy Ticket Now!" CTA remains visible while scrolling on all breakpoints
- [ ] Sticky anchor nav appears on scroll and smooth-scrolls to correct sections
- [ ] Active anchor highlights correctly based on scroll position
- [ ] Rich text renders headings, bullets, images, tables, and YouTube embeds correctly
- [ ] Ticket tiers display in 3-col grid (desktop) and 1-col (mobile)
- [ ] Available tier shows green "Buy Now" button
- [ ] Sold-out tier shows red/muted disabled "Sold Out!" button
- [ ] Free tier displays "Free" not "৳0"
- [ ] Sale window "not started" and "ended" states display and disable Buy Now correctly
- [ ] Refund policy text displays below ticket section
- [ ] Deactivated or non-existent slug returns correct HTTP 404
- [ ] "Done" event page loads but all Buy Now buttons are disabled

---

## Out of Scope — MVP-1

- Dynamic sections — Speakers, Sponsors, Schedule cards, Artists, Judges, FAQs, Partners (all deferred to MVP-2)
- Waitlist per ticket tier (MVP-2)
- Social sharing buttons
- Event reviews or ratings
- "Add to calendar" button
- Related events section
