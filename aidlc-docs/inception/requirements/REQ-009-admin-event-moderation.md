# REQ-009 — Admin — Event Moderation

## Status
Priority: High | MVP-1 | Owner: Faruk | Status: Draft

---

## Overview

The Admin Event Moderation module gives the Platform Admin full control over which events appear on the public platform. The admin reviews submitted events, approves or rejects them with a reason, and can take down live events in an emergency. An event is never visible to the public without explicit admin approval. This module is the content quality gate for the entire platform.

---

## User Journey

### Journey 1 — Review and Approve a Pending Event
1. Admin sees pending event count badge on the sidebar nav
2. Admin navigates to `/admin/dashboard/events` — list filtered to Pending by default
3. Admin clicks on a pending event — views full event detail:
   - Banner image
   - Basic info (title, category, type, date, venue)
   - Full rich text description
   - All ticket tiers (name, price, quantity, sale window)
   - Refund policy
   - Organizer name
4. Admin clicks "Approve" — event status changes to `approved`
5. Event becomes publicly visible immediately
6. Organizer receives an approval notification email

### Journey 2 — Reject a Pending Event
1. Admin reviews a pending event and finds it unsuitable
2. Admin clicks "Reject" — a reason input field appears
3. Admin enters the rejection reason and confirms
4. Event status changes to `rejected`
5. Organizer receives a rejection email with the reason displayed
6. Organizer can edit and resubmit (REQ-006)

### Journey 3 — Take Down a Live Event (Emergency)
1. Admin identifies a live event that violates platform policies
2. Admin navigates to the event detail in admin panel
3. Admin clicks "Take Down" — a reason input field appears
4. Admin enters the takedown reason and confirms
5. Event is immediately deactivated — public event page returns 404
6. Organizer receives a takedown notification email with the reason
7. All buyers who purchased tickets for this event receive an automated takedown notification email

### Journey 4 — Restore a Taken-Down Event
1. Admin reviews a previously taken-down event
2. Admin determines the issue is resolved
3. Admin clicks "Restore" — event status returns to `approved`
4. Event becomes publicly visible again
5. Organizer receives a restoration notification email

### Journey 5 — Browse All Events
1. Admin navigates to `/admin/dashboard/events`
2. Views full list of all events across all organizers
3. Filters by status, category, or organizer
4. Searches by event title
5. Clicks any event to view its detail

---

## Functional Requirements

### Event List
- FR-001: Display a paginated list of all events across all organizers
- FR-002: List columns: Event Title, Organizer, Category, Event Date, Status, Submitted Date, Action
- FR-003: Default filter — Pending events shown first on page load
- FR-004: Filter events by status — All / Pending / Approved / Rejected / Live / Ended / Taken Down
- FR-005: Filter events by category
- FR-006: Search events by title or organizer name
- FR-007: Display pending event count as a badge on the sidebar nav item
- FR-008: Status badge colour-coded — Pending (yellow), Approved/Live (green), Rejected (grey), Taken Down (red), Ended (dark grey)

### Event Detail View (Admin)
- FR-009: Display full event detail — banner image, basic info, rich text description, all ticket tiers, refund policy, organizer info
- FR-010: Display event submission history — submitted date, previous rejection reasons if any
- FR-011: Display action buttons appropriate to current status:
  - Pending → Approve, Reject
  - Approved / Live → Take Down
  - Taken Down → Restore
  - Rejected → (no action — organizer resubmits)
  - Ended → (read-only)

### Approve
- FR-012: "Approve" changes event status to `approved` — event becomes publicly visible immediately
- FR-013: Organizer receives an approval notification email on approval

### Reject
- FR-014: "Reject" requires a reason — minimum 10 characters
- FR-015: Event status changes to `rejected` — event is not visible publicly
- FR-016: Organizer receives a rejection email with the reason

### Take Down
- FR-017: "Take Down" requires a reason — available on approved and live events
- FR-018: Event is immediately deactivated on takedown — public page returns 404
- FR-019: Organizer receives a takedown notification email with the reason
- FR-020: All buyers with confirmed ticket orders for the taken-down event receive an automated email notifying them of the cancellation and advising them to contact the organizer regarding refunds

### Restore
- FR-020: "Restore" available on taken-down events — changes status back to `approved`
- FR-021: Organizer receives a restoration notification email on restore

---

## Business Rules

- BR-001: No event is publicly visible without explicit admin approval — `approved` status is required
- BR-002: Takedown is immediate — no delay between admin action and public page returning 404
- BR-003: When an event is taken down — all buyers with confirmed orders receive an automated email notification; refund processing is handled manually outside the platform in MVP-1
- BR-004: A rejected event can be resubmitted by the organizer after edits — resubmission resets status to `pending` and appears in the admin's pending queue again
- BR-005: A taken-down event can only be restored by admin — organizer cannot self-restore
- BR-006: Every moderation action (approve, reject, take down, restore) is logged with timestamp, admin identity, and reason
- BR-007: Admin can view and moderate events from any organizer — full platform visibility
- BR-008: Ended events (past event date) are read-only — no moderation actions available

---

## Acceptance Criteria

- [ ] Event list defaults to Pending on page load
- [ ] Pending event count badge displays correctly on sidebar
- [ ] Status filter, category filter, and search work correctly and can be combined
- [ ] Full event detail view renders banner, description, ticket tiers, and refund policy correctly
- [ ] Approve changes status immediately — event appears publicly
- [ ] Reject requires a reason — organizer rejection email includes the reason
- [ ] Take Down deactivates event immediately — public page returns 404
- [ ] Takedown sends automated email to organizer and all affected buyers
- [ ] Restore re-activates a taken-down event — event becomes publicly visible again
- [ ] All moderation actions are logged with timestamp and reason
- [ ] Ended events are read-only — no action buttons shown
- [ ] Admin can filter and find events across all organizers

---

## Out of Scope — MVP-1

- Automated content moderation (AI-based image or text scanning)
- Bulk moderation actions (bulk approve, bulk reject)
- Moderation queue assignment to multiple admin users
- Event appeal process (organizer formally contests a rejection or takedown)
