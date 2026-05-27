# REQ-012 — Admin — Payout Management

## Status
Priority: High | MVP-1 | Owner: Faruk | Status: Draft

---

## Overview

The Admin Payout Management module gives the Platform Admin full control over how and when organizers receive their revenue. Each organizer is assigned a payout mode — Hold & Payout (admin controls timing) or Direct Split (organizer receives funds at source via gateway). For Hold & Payout organizers, the admin manages a payout queue that moves from Pending → Processing → Completed. The admin can trigger payouts manually or configure auto-payout a set number of days after the event ends.

---

## User Journey

### Journey 1 — Set Payout Mode for an Organizer
1. Admin navigates to an organizer's profile (REQ-008) or the payout management page
2. Sees the organizer's current payout mode
3. Selects payout mode — Hold & Payout or Direct Split
4. Saves — mode applies to all future events for this organizer

### Journey 2 — Process a Manual Payout (Hold & Payout)
1. Admin navigates to `/admin/dashboard/payouts`
2. Sees the payout queue — list of organizers with pending payout balances
3. Filters by organizer or event
4. Selects a payout entry — views event name, gross revenue, commission deducted, net payout amount, organizer bank/mobile details
5. Admin processes the payout externally (bKash, bank transfer — outside the platform)
6. Admin clicks "Mark as Processing" — status changes to `processing`
7. Admin completes the transfer and clicks "Mark as Completed" — enters reference number
8. Status changes to `completed` — organizer's dashboard reflects the updated payout status

### Journey 3 — Configure Auto-Payout
1. Admin navigates to payout settings
2. Enables auto-payout globally or per organizer
3. Sets the auto-payout delay — e.g. 7 days after event end date
4. System automatically marks eligible payouts as `processing` after the delay
5. Admin still manually completes the actual transfer and marks as `completed`

### Journey 4 — Organizer Views Payout Status
1. Organizer logs into their dashboard
2. Views per-event payout status — Pending / Processing / Completed
3. Sees net payout amount and completion date (if completed)

---

## Functional Requirements

### Payout Mode Configuration
- FR-001: Per-organizer payout mode selector — Hold & Payout or Direct Split
- FR-002: Payout mode is set from the organizer's profile page or the payout management page
- FR-003: Payout mode change applies to all future events — does not affect in-progress payouts

### Payout Queue (Hold & Payout)
- FR-004: Display a paginated payout queue of all pending and processing payout entries
- FR-005: Queue columns: Organiser Name, Event Name, Event Date, Gross Revenue, Commission, Net Payout, Status, Action
- FR-006: Filter queue by status — All / Pending / Processing / Completed
- FR-007: Filter queue by organizer name or event name
- FR-008: Each payout entry shows full breakdown — gross, commission deducted, net payout amount
- FR-009: "Mark as Processing" button — moves status from `pending` to `processing`
- FR-010: "Mark as Completed" button — requires a payment reference number — moves status to `completed`
- FR-011: Completed payouts are archived but remain viewable with full history

### Auto-Payout Configuration
- FR-012: Global auto-payout toggle — On / Off
- FR-013: Auto-payout delay input — number of days after event end date (e.g. 7 days)
- FR-014: When enabled — system automatically moves eligible payout entries to `pending` queue after the delay
- FR-015: Per-organizer auto-payout override — admin can set a different delay for specific organizers

### Payout History
- FR-016: Full payout history per organizer — all completed payouts with reference numbers and dates
- FR-017: Full payout history per event — gross, commission, net, payout date, reference number

---

## Business Rules

- BR-001: Only confirmed paid orders contribute to the payout balance — pending or failed payments are excluded
- BR-002: Net payout amount = Gross Revenue − Platform Commission (recorded at order time per REQ-011)
- BR-003: Direct Split organizers do not appear in the Hold & Payout queue — their funds are split at gateway level
- BR-004: Payout status transitions are one-way — Pending → Processing → Completed — cannot be reversed
- BR-005: The actual money transfer happens outside the platform — admin marks status manually after completing the transfer
- BR-006: A payout reference number is mandatory when marking as Completed — for audit trail
- BR-007: Auto-payout only moves entries to `pending` queue — admin still manually completes the transfer and marks as `completed`
- BR-008: If an event is taken down after tickets were sold — associated payout entry is flagged for manual review before processing
- BR-009: Organizer dashboard payout status (REQ-007) is driven by the status set here by admin

---

## Acceptance Criteria

- [ ] Payout mode can be set per organizer — Hold & Payout or Direct Split
- [ ] Payout queue displays all pending and processing entries with correct figures
- [ ] Gross, commission, and net payout amounts are all shown per entry
- [ ] "Mark as Processing" updates status correctly
- [ ] "Mark as Completed" requires a reference number — status updates correctly
- [ ] Completed payouts remain viewable in history with reference number and date
- [ ] Filter by status and organizer/event works correctly
- [ ] Auto-payout delay moves eligible entries to pending queue after configured days
- [ ] Direct Split organizers do not appear in the payout queue
- [ ] Taken-down event payout entries are flagged for manual review
- [ ] Organizer dashboard reflects payout status correctly after admin updates

---

## Out of Scope — MVP-1

- Automated bank transfer or mobile banking API integration (payout is manual — admin transfers externally)
- Organizer bank / mobile money account management within the platform (stored as notes only)
- Partial payouts (pay a portion of the balance)
- Multi-currency support
- Tax withholding on payouts
- Payout dispute or appeal process
