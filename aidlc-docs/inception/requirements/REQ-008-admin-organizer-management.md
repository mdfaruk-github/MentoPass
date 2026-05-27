# REQ-008 — Admin — Organizer Management

## Status
Priority: High | MVP-1 | Owner: Faruk | Status: Draft

---

## Overview

The Admin Organizer Management module gives the Platform Admin full control over the organizer lifecycle — reviewing signup requests, approving or rejecting new organizers, and managing existing organizer accounts through suspension or banning. It also provides a full view of each organizer's profile and event history. This is the primary trust and quality gate between the platform and the organizers who list events on it.

---

## User Journey

### Journey 1 — Review and Approve a New Organizer
1. Admin receives a notification (or sees badge count) of pending organizer signups
2. Admin navigates to `/admin/dashboard/organizers` — sees list filtered to Pending
3. Admin clicks on an organizer — views their full profile (org name, contact person, email, phone, logo)
4. Admin clicks "Approve" — organizer status changes to `approved`
5. Organizer receives an approval email automatically

### Journey 2 — Reject a New Organizer
1. Admin reviews a pending organizer's profile
2. Admin clicks "Reject" — a reason input field appears
3. Admin enters the rejection reason and confirms
4. Organizer status changes to `rejected`
5. Organizer receives a rejection email with the reason

### Journey 3 — Suspend an Active Organizer
1. Admin identifies a policy-violating organizer
2. Admin navigates to the organizer's profile
3. Admin clicks "Suspend" — a reason input field appears
4. Admin enters the suspension reason and confirms
5. Organizer status changes to `suspended`
6. Organizer is immediately logged out — cannot log back in
7. Organizer's existing approved events remain live

### Journey 4 — Ban an Organizer
1. Admin identifies a severely violating organizer
2. Admin clicks "Ban" on the organizer's profile
3. Admin enters the ban reason and confirms
4. Organizer status changes to `banned`
5. Organizer cannot log in
6. All of the organizer's events are deactivated — their event pages return 404

### Journey 5 — Reinstate a Suspended or Rejected Organizer
1. Admin reviews a suspended or rejected organizer's profile
2. Admin clicks "Reinstate" — organizer status changes back to `approved`
3. Organizer receives a reinstatement email
4. Organizer can log in again

### Journey 6 — View Organizer Event History
1. Admin clicks on any organizer from the list
2. Views the organizer's full profile
3. Scrolls to event history — sees all events (all statuses) created by this organizer
4. Clicks on an event row — navigates to that event's admin detail view (REQ-009)

---

## Functional Requirements

### Organizer List
- FR-001: Display a paginated list of all organizers on the platform
- FR-002: List columns: Organisation Name, Contact Person, Email, Status, Signup Date, Total Events, Action
- FR-003: Filter organizers by status — All / Pending / Approved / Suspended / Banned / Rejected
- FR-004: Search organizers by organisation name or email
- FR-005: Status badge is colour-coded — Pending (yellow), Approved (green), Suspended (orange), Banned (red), Rejected (grey)
- FR-006: Display count of pending signups as a badge on the sidebar nav item

### Organizer Profile View
- FR-007: Display full organizer profile — Organisation Name, Contact Person Name, Email, Phone, Logo, Signup Date, Current Status
- FR-008: Display event history table — all events by this organizer with title, status, date, tickets sold
- FR-009: Display action buttons appropriate to current status:
  - Pending → Approve, Reject
  - Approved → Suspend, Ban
  - Suspended → Reinstate, Ban
  - Rejected → Reinstate
  - Banned → Unban

### Approve / Reject
- FR-010: "Approve" changes status to `approved` and triggers approval email to organizer
- FR-011: "Reject" requires a reason — status changes to `rejected` — rejection email sent with reason

### Suspend / Ban
- FR-012: "Suspend" requires a reason — status changes to `suspended` — organizer session invalidated immediately
- FR-013: "Ban" requires a reason — status changes to `banned` — all organizer events deactivated
- FR-014: "Ban" requires a reason — status changes to `banned` — all organizer events deactivated

### Reinstate / Unban
- FR-015: "Reinstate" available for `suspended` and `rejected` organizers — status changes to `approved`
- FR-016: "Unban" available for `banned` organizers — requires a note/reason — status changes to `approved`
- FR-017: On unban — organizer's events remain deactivated — admin must manually re-approve events if appropriate
- FR-018: Reinstatement and unban both trigger a notification email to the organizer

---

## Business Rules

- BR-001: New organizer accounts default to `pending` — they cannot log in or create events until `approved`
- BR-002: Only the Platform Admin can change organizer status
- BR-003: Suspending an organizer invalidates their active JWT session immediately — they are logged out
- BR-004: Suspended organizer's existing approved events remain live — clients can still view and purchase tickets
- BR-005: Banning an organizer deactivates all their events — all event pages return HTTP 404
- BR-006: Unban requires a reason — on unban the organizer's events remain deactivated and must be individually re-approved by admin
- BR-007: Every status change is recorded with a timestamp and the reason provided — visible in the organizer's profile history
- BR-008: Approval, rejection, suspension, and reinstatement all trigger automated emails to the organizer

---

## Acceptance Criteria

- [ ] Organizer list displays all organizers with correct status badges
- [ ] Status filter and search work correctly and can be combined
- [ ] Pending signup count badge shows on sidebar nav
- [ ] Organizer profile shows full details and event history
- [ ] Approve action changes status and sends approval email
- [ ] Reject action requires a reason — rejection email includes the reason
- [ ] Suspend action requires a reason — organizer session invalidated immediately
- [ ] Ban action deactivates all organizer events — their event pages return 404
- [ ] Banned organizer shows "Unban" button — requires reason before confirming
- [ ] Unban changes status to approved — organizer's events remain deactivated after unban
- [ ] Reinstate action works for suspended and rejected organizers — reinstatement email sent
- [ ] All status changes are logged with timestamp and reason in organizer profile history
- [ ] Admin cannot accidentally access another organizer's data through URL manipulation

---

## Out of Scope — MVP-1

- Organizer verification (document upload, identity check)
- Organizer tier system (Bronze, Silver, Gold organizer levels)
- Bulk organizer actions (bulk approve, bulk suspend)
- Organizer performance metrics (ratings, complaints)
- Automated suspension rules (e.g. auto-suspend after X complaints)
