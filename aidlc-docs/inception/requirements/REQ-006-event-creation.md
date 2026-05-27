# REQ-006 — Event Creation (Multi-step Form)

## Status
Priority: High | MVP-1 | Owner: Faruk | Status: Draft

---

## Overview

The Event Creation Form is a 6-step wizard inside the Organizer Panel that allows an approved organizer to create and submit an event for Platform Admin approval. The form is split into logical steps — Basic Info, Description, Banner, Ticket Tiers, Refund Policy, and Review & Submit. Progress is saved between steps so organizers can complete the form across multiple sessions. An event is not visible to the public until the Admin approves it.

---

## User Journey

### Journey 1 — Create and Submit a New Event
1. Approved organizer navigates to `/organizer/dashboard/events/create`
2. Step 1 — Basic Info: fills in title, category, event type, date, time, venue, address
3. Clicks "Next" — Step 2 loads
4. Step 2 — Description: writes event description using the rich text editor
5. Clicks "Next" — Step 3 loads
6. Step 3 — Banner: uploads event banner image
7. Clicks "Next" — Step 4 loads
8. Step 4 — Ticket Tiers: adds one or more ticket tiers with pricing and quantity
9. Clicks "Next" — Step 5 loads
10. Step 5 — Refund Policy: writes the refund policy for this event
11. Clicks "Next" — Step 6 loads
12. Step 6 — Review & Submit: reviews all entered information across all steps
13. Clicks "Submit for Approval"
14. Event status set to `pending` — organizer sees confirmation message
15. Platform Admin receives notification of new event pending review

### Journey 2 — Save Draft and Return Later
1. Organizer fills in Steps 1–3 and closes the browser
2. Organizer returns to `/organizer/dashboard/events/create` or My Events
3. Draft event is listed in My Events with status `draft`
4. Organizer resumes from where they left off

### Journey 3 — Edit Before or After Approval
1. Organizer submitted an event — status is `pending` or `approved` / `live`
2. Organizer realises a mistake and navigates to the event in My Events
3. Organizer clicks "Edit" — all steps are editable regardless of status
4. Organizer saves changes — updates are applied immediately
5. If event is `pending` — admin reviews the updated version
6. If event is `approved` or `live` — changes go live immediately without re-approval

### Journey 4 — View Rejection and Resubmit
1. Admin rejects the event with a reason
2. Organizer sees the event in My Events with status `rejected` and the rejection reason displayed
3. Organizer clicks "Edit & Resubmit" — all steps are editable
4. Organizer makes corrections and resubmits — status returns to `pending`

---

## Functional Requirements

### Step Progress & Navigation
- FR-001: Display a step progress indicator showing all 6 steps and the current active step
- FR-002: Organizer can navigate back to previous steps without losing entered data
- FR-003: Clicking "Next" validates the current step before proceeding — errors shown inline
- FR-004: Form progress is auto-saved as a draft after each completed step
- FR-005: Draft events are accessible from My Events with status `draft`

### Step 1 — Basic Info
- FR-006: Fields: Event Title, Category (dropdown from admin-managed list), Event Type (text or dropdown), Event Date, Start Time, End Time, Venue Name, Full Address
- FR-007: All fields in Step 1 are required
- FR-008: Event Date must be a future date

### Step 2 — Description
- FR-009: Rich text editor — supports headings, bold, italic, underline, bullet lists, numbered lists, blockquote
- FR-010: Rich text editor supports image upload (inline images within description)
- FR-011: Rich text editor supports table insertion
- FR-012: Rich text editor supports YouTube video embed by URL
- FR-013: Description is required — cannot be empty

### Step 3 — Banner
- FR-014: Single banner image upload
- FR-015: Accepted formats: JPG, PNG, WebP — max 5MB
- FR-016: Image preview shown after upload
- FR-017: Organizer can replace the uploaded image before submitting
- FR-018: Banner upload is required

### Step 4 — Ticket Tiers
- FR-019: Organizer can add multiple ticket tiers (minimum 1 required)
- FR-020: Each tier has fields: Tier Name (required), Price in ৳ (required — 0 for free), Total Quantity (required), Description (optional rich text), Sale Start Date (optional), Sale End Date (optional), Per-order Quantity Limit (optional)
- FR-021: Organizer can add, edit, and remove tiers — at least 1 tier must remain
- FR-022: Tiers are displayed as a list — each tier collapsible for editing
- FR-023: Free tier is allowed only if the platform admin has enabled free events

### Step 5 — Refund Policy
- FR-024: Plain text area for organizer to write their refund policy
- FR-025: Refund policy is required — cannot be empty
- FR-026: Character limit: minimum 20 characters

### Step 6 — Review & Submit
- FR-027: Display a full read-only summary of all entered data across all 5 steps
- FR-028: Each section in the summary has an "Edit" link that returns to that step
- FR-029: "Submit for Approval" button submits the event — sets status to `pending`
- FR-030: On submission — show confirmation: "Your event has been submitted for review."

### My Events List
- FR-031: Display all organizer's events with status: Draft / Pending / Approved / Rejected / Live / Ended
- FR-032: Show rejection reason inline for rejected events
- FR-033: Allow edit for all event statuses — Draft, Pending, Rejected, Approved, Live
- FR-034: Edits to an approved or live event are applied immediately without requiring re-approval

---

## Business Rules

- BR-001: An event is not visible to the public until Admin sets status to `approved`
- BR-002: Organizer can edit an event at any status — including `approved` and `live` — changes apply immediately
- BR-002a: Event slug remains immutable after first approval even if the title is edited
- BR-003: Event slug is auto-generated from the event title at the time of first submission — immutable after approval
- BR-004: Free ticket tiers (price = 0) are only allowed if the platform-wide free events setting is enabled by Admin
- BR-005: Sale End Date must be before or equal to the Event Date
- BR-006: Sale Start Date must be before Sale End Date if both are provided
- BR-007: Per-order quantity limit must be between 1 and the tier's total quantity
- BR-008: At least 1 ticket tier is required before an event can be submitted
- BR-009: Rejected event can be resubmitted after edits — resubmission resets status to `pending`
- BR-010: Draft events are not submitted for review — organizer must explicitly click "Submit for Approval"
- BR-011: Banner image is stored on file storage — only the file path is saved in the database

---

## Acceptance Criteria

- [ ] Step progress indicator shows correct active step at all times
- [ ] Navigating back to a previous step retains all entered data
- [ ] "Next" button validates current step and shows inline errors before proceeding
- [ ] Draft is saved after each step — resumable from My Events
- [ ] Event Date rejects past dates
- [ ] Rich text editor supports images, tables, and YouTube embeds
- [ ] Banner upload rejects files over 5MB or wrong format — preview shown after upload
- [ ] At least 1 ticket tier is required — cannot submit with zero tiers
- [ ] Free tier (price = 0) blocked if platform free events setting is disabled
- [ ] Sale End Date before Event Date is enforced
- [ ] Review step shows correct summary of all steps with working Edit links
- [ ] Submitted event status is set to `pending` — confirmation message shown
- [ ] My Events list shows correct status for each event
- [ ] Rejection reason is visible on rejected events
- [ ] Organizer can edit events at any status including approved and live
- [ ] Edits to approved/live events apply immediately without re-approval
- [ ] Event slug does not change when the title is edited after approval

---

## Out of Scope — MVP-1

- Dynamic sections — Speakers, Sponsors, Schedule, Artists, FAQs etc. (MVP-2)
- Co-organizer / multiple organizer accounts per event
- Event duplication / clone existing event
- Recurring events (same event on multiple dates)
- Private / invite-only events
- Custom registration fields defined by organizer (MVP-2)
