# Services — MentoPass MVP-1

> Backend service definitions. Each service owns one domain. No service reaches into another service's database table directly — always calls the owning service.

---

## AuthService
**Owns:** JWT issuance, session management, password reset tokens

| Method | Description |
|---|---|
| `loginAdmin(email, password)` | Validate admin credentials → issue JWT |
| `loginOrganizer(email, password)` | Validate organizer credentials + status check → issue JWT |
| `validateToken(token)` | Verify JWT signature and expiry → return decoded payload |
| `forgotPassword(email)` | Generate reset token → trigger EmailService |
| `resetPassword(token, newPassword)` | Validate token → update password → invalidate token |
| `logout()` | Invalidate session (clear cookie via frontend) |

---

## AdminService
**Owns:** Admin account data

| Method | Description |
|---|---|
| `getAdminByEmail(email)` | Fetch admin record for auth |

---

## OrganizerService
**Owns:** Organizer profiles, status management

| Method | Description |
|---|---|
| `createOrganizer(data)` | Create organizer with status `pending` |
| `getOrganizerById(id)` | Fetch organizer profile |
| `getOrganizerByEmail(email)` | Fetch organizer for auth lookup |
| `updateProfile(id, data)` | Update org name, contact, phone, logo |
| `updateStatus(id, status, reason)` | Change organizer status — log the change |
| `listOrganizers(filters)` | Paginated list with status/search filters |
| `getStatusHistory(id)` | All past status changes with timestamps and reasons |

---

## EventService
**Owns:** Event records, slug generation, status workflow

| Method | Description |
|---|---|
| `createEvent(organizerId, data)` | Create event as `draft` |
| `updateEvent(id, data)` | Update event fields — allowed at any status |
| `submitForApproval(id)` | Change status `draft`/`rejected` → `pending` |
| `approveEvent(id, adminId)` | Change status → `approved` — generate slug if first approval |
| `rejectEvent(id, reason, adminId)` | Change status → `rejected` — store reason |
| `takeDownEvent(id, reason, adminId)` | Deactivate event — trigger buyer notification emails |
| `restoreEvent(id, adminId)` | Re-activate taken-down event |
| `getEventBySlug(slug)` | Fetch approved active event for public pages |
| `listEvents(filters)` | Paginated list — public or admin filters |
| `listOrganizerEvents(organizerId)` | All events for one organizer |
| `generateSlug(title)` | URL-safe slug from title — immutable after first approval |

---

## CategoryService
**Owns:** Category list

| Method | Description |
|---|---|
| `listCategories(activeOnly)` | Fetch all or active-only categories |
| `createCategory(data)` | Add new category — default `active` |
| `updateCategory(id, data)` | Edit name or display order |
| `setStatus(id, status)` | Enable or disable category |
| `deleteCategory(id)` | Delete only if event count = 0 |

---

## TicketTierService
**Owns:** Ticket tier records per event, quantity tracking

| Method | Description |
|---|---|
| `createTier(eventId, data)` | Add a tier to an event |
| `updateTier(id, data)` | Edit tier fields |
| `deleteTier(id)` | Remove tier — only before first order |
| `listTiers(eventId)` | All tiers for an event |
| `reserveQuantity(tierId, qty)` | Hold quantity for checkout — TTL 10 min |
| `releaseReservation(reservationId)` | Release held quantity on expiry or cancel |
| `decrementQuantity(tierId, qty)` | Confirm quantity reduction on successful order |
| `checkAvailability(tierId, qty)` | Check if requested quantity is available |

---

## OrderService
**Owns:** Order records, reservation management

| Method | Description |
|---|---|
| `createOrder(data)` | Create order + reserve tier quantity + record commission |
| `confirmOrder(orderId, paymentRef)` | Mark order confirmed after payment success |
| `failOrder(orderId)` | Mark order failed — release reservation |
| `getOrder(orderId)` | Fetch single order |
| `listOrdersByEvent(eventId)` | All confirmed orders for an event (attendee list) |
| `getOrdersByBuyerEmail(email)` | All orders for a buyer email |
| `exportAttendeesCSV(eventId)` | Generate CSV of all confirmed orders for an event |

---

## PaymentService
**Owns:** Payment gateway interaction, callback handling

| Method | Description |
|---|---|
| `initiatePayment(orderId, method, amount)` | Create payment session with gateway → return redirect URL |
| `handleCallback(payload)` | Process gateway callback — verify signature → confirm or fail order |
| `verifyPayment(reference)` | Re-verify payment status with gateway (fallback) |

---

## CommissionService
**Owns:** Commission configuration, commission calculation

| Method | Description |
|---|---|
| `getEffectiveRate(eventId)` | Return per-event override if set, else global default |
| `calculateCommission(eventId, unitPrice, qty)` | Compute commission amount for an order |
| `recordCommission(orderId, amount)` | Store commission amount against the order |
| `setGlobalRate(type, rate)` | Update global commission configuration |
| `setEventOverride(eventId, type, rate)` | Set per-event commission override |
| `removeEventOverride(eventId)` | Revert event to global rate |
| `setFreeEventsToggle(enabled)` | Enable or disable free ticket tiers platform-wide |
| `getChangeHistory()` | Log of all global rate changes |

---

## PayoutService
**Owns:** Payout balances, payout queue, payout mode per organizer

| Method | Description |
|---|---|
| `setPayoutMode(organizerId, mode)` | Set Hold & Payout or Direct Split for organizer |
| `creditBalance(organizerId, eventId, amount)` | Add net payout amount after confirmed order |
| `getPendingPayouts(filters)` | Paginated payout queue |
| `markProcessing(payoutId, adminId)` | Move payout status → `processing` |
| `markCompleted(payoutId, reference, adminId)` | Move payout status → `completed` — store reference |
| `getOrganizerPayoutHistory(organizerId)` | All completed payouts for an organizer |
| `flagForReview(payoutId, reason)` | Flag a payout entry for manual review |
| `runAutoPayoutJob()` | Move eligible entries to pending queue after configured delay |

---

## AnalyticsService
**Owns:** Platform-wide aggregated stats

| Method | Description |
|---|---|
| `getPlatformSummary()` | Total events by status, total tickets sold, total revenue, total commission |
| `getEventBreakdown(filters)` | Per-event stats — tickets sold, gross revenue, commission |

---

## EmailService
**Owns:** All transactional email sending

| Method | Description |
|---|---|
| `sendOrganizerApproval(organizer)` | Organizer account approved |
| `sendOrganizerRejection(organizer, reason)` | Organizer account rejected with reason |
| `sendOrganizerReinstatement(organizer)` | Organizer account reinstated/unbanned |
| `sendPasswordResetEmail(organizer, resetLink)` | Password reset link |
| `sendEventApproval(organizer, event)` | Event approved notification |
| `sendEventRejection(organizer, event, reason)` | Event rejected with reason |
| `sendEventTakedown(organizer, event, reason)` | Event taken down with reason |
| `sendBuyerTakedownNotification(buyer, event)` | Buyer notified of event takedown |
| `sendQRTicketEmail(buyer, order, tickets)` | QR-coded ticket delivery on purchase |
| `sendOrderConfirmation(buyer, order)` | Order confirmation auto-reply |
| `sendContactAutoReply(contact)` | Contact form submission acknowledgement |

---

## StorageService
**Owns:** File upload and storage management

| Method | Description |
|---|---|
| `uploadImage(file, folder)` | Upload image to storage — return stored file path |
| `deleteImage(filePath)` | Remove image from storage |
| `getPublicUrl(filePath)` | Construct full public URL from stored path |

---

## ContactService
**Owns:** Contact form submissions

| Method | Description |
|---|---|
| `saveMessage(data)` | Store contact message with IP hash and timestamp |
| `listMessages(filters)` | Paginated list of contact messages for admin |
