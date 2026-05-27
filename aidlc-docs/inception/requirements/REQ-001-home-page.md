# REQ-001 — Home Page

## Status
Priority: High | MVP-1 | Owner: Faruk | Status: Updated — "What We Offer" section added

---

## Overview

The Home Page is the main public landing page of MentoPass (`mentopass.com/`). It serves as the platform's first impression — showcasing the brand, surfacing featured events via a hero slider, allowing quick navigation by category, and displaying a grid of upcoming events. It must drive visitors toward discovering and clicking into event detail pages.

---

## User Journey

1. Visitor lands on `mentopass.com/`
2. Hero slider is visible immediately above the fold — featured events cycle automatically
3. Visitor can manually navigate slider (prev/next arrows or dot indicators)
4. Visitor sees category pills below the hero — clicks a category pill
5. Browser navigates to `/events?category={slug}` — pre-filtered events listing
6. Visitor scrolls down — sees upcoming events grid
7. Visitor clicks an event card
8. Browser navigates to `/events/{slug}` — event detail page
9. Visitor scrolls to bottom — footer visible with contact info, links, payment logos

---

## Functional Requirements

### Hero Slider
- FR-001: Display a full-width hero slider featuring admin-marked featured events
- FR-002: Each slide shows: event banner image, event title, date, venue, status badge, and a "View Event" CTA button
- FR-003: Slider auto-plays with a configurable interval (default 5 seconds)
- FR-004: Manual navigation via previous/next arrows and dot indicators
- FR-005: Clicking a slide CTA navigates to that event's detail page `/events/{slug}`
- FR-006: Slider displays a minimum of 1 slide and a maximum of 8 slides

### Category Pills
- FR-007: Display all active event categories as horizontally scrollable pill buttons
- FR-008: Each pill shows the category name
- FR-009: Clicking a pill navigates to `/events?category={slug}`

### Upcoming Events Grid
- FR-010: Display a grid of upcoming and live approved events sorted by event date ascending
- FR-011: Each event card displays: banner image, event title, venue, date, starting price ("from ৳X"), status badge
- FR-012: Free events display "Free" as the price
- FR-013: Clicking an event card navigates to `/events/{slug}`
- FR-014: Grid shows a maximum of 8 events with a "View All Events" link to `/events`
- FR-015: Status badge reflects real-time event status: Live / Upcoming / Closed / Done

### "What We Offer" Section

- FR-021: Display a dedicated section on the home page titled **"Why MentoPass?"** (preferred) that communicates the platform's core value propositions to both attendees and organizers
- FR-022: Render 6 feature cards arranged in a responsive grid — 3 columns on desktop, 2 on tablet, 1 on mobile
- FR-023: Cards 1–4 address **attendees**; cards 5–6 address **organizers** — visually grouped into two labeled sub-rows ("For Attendees" / "For Organizers") or displayed as a single unified grid (implementation decision)
- FR-024: Each card contains: a colorful outlined icon (top), a bold single-line title, and a 2–3 line plain-language description
- FR-025: Cards apply a subtle lift effect on hover (translateY + shadow increase)
- FR-026: Section is static — no API calls, no admin-managed content — copy is hardcoded in the component

**Card Content (canonical, do not alter during implementation without updating this doc):**

| # | Audience | Title | Description |
|---|---|---|---|
| 1 | Attendee | Instant Registration | Register for any event in minutes. Simple form, no hassle, no account required for basic purchases. |
| 2 | Attendee | Ticket Delivered to Your Inbox | Your ticket arrives instantly via email right after payment — no waiting, no printing needed. |
| 3 | Attendee | Secure Payment Gateway | Pay safely using bKash, Nagad, or card. Every transaction is encrypted and protected. |
| 4 | Attendee | MentoPass QR Ticket | Your unique QR code is your entry pass. Show it at the venue — fast, paperless, fraud-proof. |
| 5 | Organizer | Organizer Dashboard | Real-time sales tracking, attendee lists, revenue insights — everything organizers need to run a successful event. |
| 6 | Organizer | Guaranteed Payouts | Organizers receive their earnings directly to their account. Transparent, on-time, zero risk. |

### Footer
- FR-016: Display platform name and tagline
- FR-017: Display contact information — address, phone number, email
- FR-018: Display navigation links — Home, Events, Contact Us
- FR-019: Display accepted payment method logos (bKash, Nagad, Card)
- FR-020: Display copyright notice

---

## Business Rules

- BR-001: Only events with status `approved` and `is_active = true` appear on the home page
- BR-002: Ended (`Done`) and `Closed` events are excluded from the upcoming events grid
- BR-003: Hero slider only shows events explicitly marked as `is_featured = true` by admin
- BR-004: If no featured events exist, hero slider is hidden — no empty slider shown
- BR-005: Starting price shown on event card is the lowest price among all active ticket tiers for that event
- BR-006: If all ticket tiers for an event are free (price = 0), card shows "Free"
- BR-007: Category pills only show categories that have at least one approved active event
- BR-008: Events grid is sorted by `event_date` ascending — soonest event first
- BR-009: Admin can control which events appear in the hero slider via the admin panel
- BR-010: "What We Offer" card content is static — it is never fetched from the API and never editable via the admin panel; changes require a code deploy
- BR-011: Card copy must remain audience-accurate — attendee cards (1–4) must not reference organizer workflows, and organizer cards (5–6) must not reference attendee actions

---

## Acceptance Criteria

- [ ] Hero slider renders and auto-plays on page load
- [ ] Clicking a slide CTA navigates to the correct event detail page
- [ ] Slider does not render if no featured events exist
- [ ] Category pills render only active categories that have at least one event
- [ ] Clicking a category pill navigates to `/events?category={slug}`
- [ ] Events grid shows only approved, active, upcoming/live events
- [ ] Event card displays banner, title, venue, date, correct starting price, and status badge
- [ ] Free events show "Free" not "৳0"
- [ ] "View All Events" link navigates to `/events`
- [ ] Footer displays contact info, nav links, and payment logos
- [ ] Page is fully responsive — mobile, tablet, desktop
- [ ] Page loads within performance targets (LCP ≤ 2.5s on 4G mobile)
- [ ] "What We Offer" section renders all 6 cards with correct icon, title, and description
- [ ] Cards are visually grouped by audience (attendee vs. organizer) — either via labeled rows or a clear visual separator
- [ ] Hover effect (card lift) is visible on desktop; absent on touch devices
- [ ] Grid collapses correctly: 3 columns → 2 columns → 1 column at responsive breakpoints
- [ ] Section does not make any API call — page load time is unaffected by this section

---

## Out of Scope — MVP-1

- Keyword search on home page (search is available on `/events` page only)
- Personalized event recommendations based on user history
- "Featured Organizer" or "Top Organizer" section
- Testimonials or social proof section
- Blog or news section
- Push notification subscription prompt
