# REQ-014 — Contact Us Page

## Status
Priority: Low | MVP-1 | Owner: Faruk | Status: Draft

---

## Overview

The Contact Us Page (`mentopass.com/contact`) is a simple public page that allows visitors — clients, potential organizers, or anyone — to send a message to the MentoPass team. It displays the platform's contact information and a contact form. Submitted messages are stored in the database and can be reviewed by the admin. An auto-reply email is sent to the sender confirming receipt.

---

## User Journey

### Journey 1 — Visitor Sends a Message
1. Visitor navigates to `mentopass.com/contact`
2. Sees platform contact information — address, phone, email
3. Fills in the contact form — Full Name, Email, Message
4. Submits the form
5. Sees a success message — "Thank you! Your message has been received. We will get back to you shortly."
6. Visitor receives an auto-reply email confirming their message was received
7. Admin can view the submitted message in the admin panel

### Journey 2 — Form Validation Failure
1. Visitor submits the form with missing or invalid fields
2. Inline validation errors are shown per field
3. Form is not submitted until all fields are valid

---

## Functional Requirements

### Contact Information Display
- FR-001: Display platform address
- FR-002: Display platform phone number
- FR-003: Display platform email address
- FR-004: Contact details are managed as static content in the codebase or environment config for MVP-1

### Contact Form
- FR-005: Form fields: Full Name (required), Email (required), Message (required)
- FR-006: Email field validated for correct format
- FR-007: Message field — minimum 10 characters, maximum 1000 characters
- FR-008: Submit button shows a loading state while the request is in progress
- FR-009: On success — show inline success message, clear the form
- FR-010: On failure — show a generic error message, retain form values

### Confirmation Email
- FR-011: On successful submission — send an auto-reply email to the visitor's email address
- FR-012: Auto-reply email contains: visitor's name, confirmation that the message was received, and a note that the team will respond shortly

### Rate Limiting
- FR-013: Contact form is rate-limited — maximum 5 submissions per IP address per hour

---

## Business Rules

- BR-001: All submitted messages are stored in the database with: name, email, message, IP hash, submitted timestamp
- BR-002: IP address is SHA-256 hashed before storage — never stored raw
- BR-003: Auto-reply email does not include the visitor's original message — confirmation only
- BR-004: Admin can view submitted messages in the admin panel (basic list view — no reply functionality in MVP-1)
- BR-005: Rate limit of 5 submissions per IP per hour prevents spam

---

## Acceptance Criteria

- [ ] Contact information displays correctly on the page
- [ ] Form validates all fields with inline errors before submission
- [ ] Successful submission shows success message and clears the form
- [ ] Auto-reply confirmation email received by visitor after submission
- [ ] Submitted message is stored in the database and visible in admin panel
- [ ] Rate limit blocks submissions beyond 5 per IP per hour
- [ ] IP address is stored as a hash — not raw
- [ ] Form retains values on server-side failure
- [ ] Page is fully responsive on mobile, tablet, desktop

---

## Out of Scope — MVP-1

- Admin reply to contact messages from within the platform
- Live chat widget
- Support ticket system
- FAQ section on the contact page
- Contact form for organizer-specific enquiries (separate form)
