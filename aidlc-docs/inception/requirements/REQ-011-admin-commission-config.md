# REQ-011 — Admin — Commission Configuration

## Status
Priority: High | MVP-1 | Owner: Faruk | Status: Draft

---

## Overview

The Admin Commission Configuration module gives the Platform Admin full control over how the platform earns revenue from ticket sales. The admin sets a global default commission rate (percentage or fixed amount per ticket), can override it per individual event, and controls whether free events are allowed on the platform. Commission is calculated and recorded at the time of each order — not at payout time.

---

## User Journey

### Journey 1 — Set Global Default Commission
1. Admin navigates to `/admin/dashboard/commission`
2. Views the current global commission settings
3. Selects commission type — Percentage or Fixed Amount
4. Enters the rate (e.g. 5% or ৳50 per ticket)
5. Saves — new rate applies to all future orders on events without a per-event override

### Journey 2 — Override Commission for a Specific Event
1. Admin is reviewing an event in the event moderation view (REQ-009)
2. Admin sees a commission override section on the event detail page
3. Admin toggles on "Override commission for this event"
4. Selects override type — Percentage or Fixed Amount
5. Enters the override rate
6. Saves — this event uses the override rate; all others use the global default

### Journey 3 — Remove a Per-Event Override
1. Admin navigates to an event's detail in the admin panel
2. Admin toggles off "Override commission for this event"
3. Event reverts to using the global default commission rate

### Journey 4 — Toggle Free Events
1. Admin navigates to `/admin/dashboard/commission`
2. Sees the "Allow Free Events" toggle — currently On or Off
3. Admin toggles it Off — organizers can no longer set ticket tier price to ৳0
4. Existing free events are unaffected — only new tier creation is blocked
5. Admin toggles it back On — free tiers allowed again platform-wide

---

## Functional Requirements

### Global Commission Settings
- FR-001: Display current global commission type and rate prominently
- FR-002: Commission type selector — Percentage (%) or Fixed Amount (৳) per ticket
- FR-003: Rate input field — numeric, required
- FR-004: Percentage type: rate must be between 0.01% and 100%
- FR-005: Fixed amount type: rate must be between ৳1 and ৳10,000
- FR-006: Save button — changes apply to all future orders without a per-event override
- FR-007: Display last updated timestamp and "Updated by Admin" label

### Free Events Toggle
- FR-008: "Allow Free Events" toggle — On / Off
- FR-009: When Off — organizers cannot set ticket tier price to ৳0 during event creation (REQ-006 FR-023)
- FR-010: Toggle change applies immediately — no page reload required
- FR-011: Display current toggle state clearly — "Free events are currently allowed / not allowed"

### Per-Event Commission Override
- FR-012: Commission override section available on each event's admin detail page (REQ-009)
- FR-013: "Override commission" toggle — Off by default (uses global rate)
- FR-014: When toggled On — show override type and rate input fields (same as global settings)
- FR-015: Override rate is saved per event — independent of global setting changes
- FR-016: When toggled Off — event reverts to global default rate immediately
- FR-017: Display the effective commission rate on the event detail — "Using global rate: 5%" or "Override: ৳50 per ticket"

### Commission History
- FR-018: Display a log of global commission rate changes — previous rate, new rate, date changed

---

## Business Rules

- BR-001: Commission is calculated and recorded at order creation time — changing the rate after an order is placed does not affect that order
- BR-002: Per-event override takes precedence over the global default — always
- BR-003: Free events toggle blocks new free tier creation when Off — it does not retroactively affect existing approved free events
- BR-004: Commission applies per ticket unit — for an order of 3 tickets at 5% commission on ৳1000 each: commission = ৳150 total
- BR-005: Fixed amount commission applies per ticket unit — for an order of 3 tickets at ৳50 fixed: commission = ৳150 total
- BR-006: Commission rate of 0% is valid — platform may choose to waive commission for specific events
- BR-007: All commission rate changes are logged with timestamp for audit purposes

---

## Acceptance Criteria

- [ ] Global commission type and rate display correctly on page load
- [ ] Switching between Percentage and Fixed Amount updates the input validation accordingly
- [ ] Saving global rate change applies to all new orders without a per-event override
- [ ] Commission history log shows all previous rate changes with dates
- [ ] Free Events toggle applies immediately — organizers cannot create ৳0 tiers when Off
- [ ] Existing free events are unaffected when Free Events toggle is turned Off
- [ ] Per-event override can be set independently for any event
- [ ] Event detail shows effective commission rate clearly — global or override
- [ ] Removing a per-event override reverts the event to the global rate immediately
- [ ] Commission of 0% is accepted as a valid rate
- [ ] Order commission amount is calculated correctly for both percentage and fixed types

---

## Out of Scope — MVP-1

- Tiered commission (different rates based on ticket price range)
- Organizer-negotiated commission rates (admin sets globally or per event only)
- Commission waiver requests from organizers
- Tax calculation or GST/VAT on commission
- Commission reports or export
