# REQ-004 — Checkout & Payment Flow

## Status
Priority: High | MVP-1 | Owner: Faruk | Status: Draft

---

## Overview

The Checkout & Payment Flow is triggered when a visitor clicks "Buy Now" on a ticket tier from the Event Detail Page (REQ-003). It collects registrant information, shows an order summary, processes payment via the platform's selected gateway, and delivers a QR-coded ticket by email on success. This flow must be fast, trustworthy, and mobile-friendly — it is the core revenue-generating interaction on the platform.

---

## User Journey

### Journey 1 — Successful Purchase
1. Visitor clicks "Buy Now" on a ticket tier on the Event Detail Page
2. Registration form opens (modal or dedicated page)
3. Visitor fills in: Full Name, Email, Phone
4. Visitor selects quantity (within per-order limit for that tier)
5. Order summary displays: tier name, quantity, unit price, total amount
6. Visitor selects payment method — bKash / Nagad / Card
7. Visitor is redirected to or shown the payment gateway interface
8. Visitor completes payment on the gateway
9. Gateway confirms payment — platform records the order
10. Visitor is shown an order confirmation page
11. QR-coded ticket is sent to the visitor's email

### Journey 2 — Payment Failure
1. Visitor completes gateway steps but payment fails (declined / timeout)
2. Visitor is returned to the checkout with a clear error message
3. Visitor can retry payment without re-entering registration details

### Journey 3 — Quantity Sells Out During Checkout
1. Visitor opens checkout for a tier
2. Another buyer purchases the last remaining ticket before this visitor completes payment
3. On payment attempt, platform detects quantity = 0
4. Visitor is shown an error — "Sorry, this ticket tier just sold out"
5. Visitor is returned to the Event Detail Page

---

## Functional Requirements

### Registration Form
- FR-001: Display a registration form triggered by "Buy Now" button click
- FR-002: Form collects: Full Name, Email, Phone Number
- FR-003: Quantity selector — default 1, max = per-order limit defined for that tier
- FR-004: All fields are required — inline validation on submit
- FR-005: Email field validated for correct format
- FR-006: Phone field validated for Bangladesh mobile number format

### Order Summary
- FR-007: Display order summary alongside or below the form:
  - Event name
  - Ticket tier name
  - Quantity
  - Unit price
  - Total amount (quantity × unit price)
- FR-008: Total updates dynamically when quantity changes
- FR-009: Free tickets show ৳0 total — payment step is skipped

### Payment
- FR-010: Display payment method options — bKash, Nagad, Card (based on configured gateway)
- FR-011: Visitor selects one payment method before proceeding
- FR-012: On proceed — visitor is redirected to or shown the payment gateway interface
- FR-013: Platform handles gateway callback (success / failure / cancel)

### Order Confirmation
- FR-014: On successful payment — show order confirmation page with:
  - Order reference number
  - Event name, date, venue
  - Ticket tier and quantity purchased
  - Registrant name and email
  - Message: "Your ticket has been sent to {email}"
- FR-015: Confirmation page has a "Back to Events" link

### QR Ticket Email
- FR-016: On successful payment — send a ticket confirmation email to the registrant's email
- FR-017: Email contains:
  - Event name, date, time, venue
  - Registrant name
  - Ticket tier name
  - Unique QR code per ticket (one QR per ticket unit purchased)
  - Order reference number
- FR-018: Each ticket in a multi-ticket order gets its own unique QR code

---

## Business Rules

- BR-001: Ticket quantity is reserved temporarily when checkout begins — held for a limited time (e.g. 10 minutes) to prevent overselling
- BR-002: If reservation expires before payment completes — quantity is released and visitor sees an expired session message
- BR-003: Per-order quantity limit is enforced — visitor cannot purchase more than the tier's defined limit in one order
- BR-004: Payment must be verified via gateway callback before order is recorded — never trust frontend confirmation alone
- BR-005: Free tickets (price = 0) skip the payment step entirely — order is confirmed immediately on form submission
- BR-006: Each QR code is unique per ticket and linked to the order in the database — used for check-in validation in MVP-2
- BR-007: Platform commission is calculated and recorded at the time of order creation — before payout processing
- BR-008: A confirmed order cannot be cancelled by the visitor in MVP-1 — refund policy is set by the organizer and handled manually
- BR-009: Order confirmation email must be sent within 2 minutes of payment confirmation
- BR-010: If email delivery fails — order is still valid; platform retries email delivery

---

## Acceptance Criteria

- [ ] "Buy Now" click opens the registration form correctly
- [ ] All form fields validate correctly — required, email format, phone format
- [ ] Quantity selector respects per-order limit
- [ ] Order summary updates dynamically when quantity changes
- [ ] Free ticket skips payment and confirms immediately
- [ ] Payment method selection is required before proceeding
- [ ] Successful payment shows correct order confirmation page
- [ ] QR ticket email is received within 2 minutes of payment
- [ ] Each ticket in a multi-quantity order has a unique QR code
- [ ] Payment failure returns visitor to checkout with clear error message
- [ ] Sold-out during checkout shows appropriate error message
- [ ] Reservation hold prevents overselling during active checkout sessions
- [ ] Platform commission is recorded correctly on each order
- [ ] Form and confirmation page are fully responsive on mobile

---

## Out of Scope — MVP-1

- Client account / login required to purchase (guest checkout only in MVP-1)
- MentoPass wallet / in-app QR ticket viewer (MVP-2)
- WhatsApp ticket delivery (MVP-2)
- Client-side refund request flow (MVP-2)
- Waitlist when sold out (MVP-2)
- Discount codes or promo codes
- Group booking with individual attendee names per ticket
