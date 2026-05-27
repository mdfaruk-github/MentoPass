# Components — MentoPass MVP-1

> UI components only. One component per file. Organised by panel.

---

## Shared / UI Primitives

| Component | Responsibility |
|---|---|
| `Button` | Primary, secondary, danger, ghost variants — loading state |
| `Input` | Text input with label, error state, helper text |
| `Modal` | Accessible modal shell — focus trap, Escape to close |
| `Badge` | Status label — colour variants per status value |
| `Spinner` | Loading indicator — inline and full-page variants |
| `ConfirmDialog` | Destructive action confirmation — title, message, confirm/cancel |
| `Pagination` | Page navigation — previous, page numbers, next |
| `EmptyState` | No-results message with optional CTA button |
| `Toast` | Success / error / info notification — auto-dismiss |
| `FileUpload` | Single file upload with preview and validation feedback |
| `RichTextEditor` | Advanced editor — headings, bold, lists, images, tables, YouTube embed |
| `StatusBadge` | Event/organizer status pill — colour-coded per status |

---

## Public Website

| Component | Responsibility |
|---|---|
| `Navbar` | Top navigation — logo, links (Home, Events, Contact), responsive hamburger |
| `Footer` | Platform info, nav links, payment method logos, copyright |
| `HeroSlider` | Auto-playing featured event slider — prev/next arrows, dot indicators |
| `HeroSlide` | Single slide — banner image, event title, date, venue, status badge, CTA button |
| `CategoryPills` | Horizontal scrollable category filter pills — active state, navigate to /events?category= |
| `EventCard` | Event grid card — banner, title, venue, date, starting price, status badge |
| `EventsGrid` | Responsive event card grid — 3 col desktop, 2 col tablet, 1 col mobile |
| `EventFilters` | Search bar + category pills + status filter — sticky on listing page |
| `EventHeroBanner` | Full-width event banner image |
| `EventIdentityBar` | Event title, venue, date, time, status badge, organizer name + logo |
| `StickyAnchorNav` | Sticky nav bar — About and Tickets anchor links, active highlight on scroll |
| `StickyBuyButton` | Persistent "Buy Ticket Now!" CTA — changes to "Sold Out" when all tiers exhausted |
| `EventDescriptionSection` | Renders organizer rich text description — images, tables, YouTube embeds |
| `TicketTierGrid` | Responsive ticket tier card grid — 3 col desktop, 1 col mobile |
| `TicketTierCard` | Single tier — name, price, description, sale window, quantity remaining, Buy Now / Sold Out button |
| `RefundPolicySection` | Displays organizer refund policy text |
| `ContactForm` | Name, email, message fields — inline validation, success/error state |

---

## Checkout Flow

| Component | Responsibility |
|---|---|
| `PurchaseModal` | Checkout container — registration form + order summary + payment |
| `RegistrationForm` | Full Name, Email, Phone, quantity selector — validation |
| `OrderSummary` | Event name, tier, quantity, unit price, total — updates on quantity change |
| `PaymentMethodSelector` | bKash / Nagad / Card selection |
| `OrderConfirmationPage` | Post-payment success page — order reference, event info, email notice |

---

## Organizer Panel

| Component | Responsibility |
|---|---|
| `OrganizerSidebar` | Navigation — Dashboard, My Events, Create Event, Profile, Logout |
| `OrganizerHeader` | Top bar — organizer name, page title |
| `OrganizerDashboardStats` | Summary cards — total events, total tickets sold, total revenue |
| `OrganizerEventsList` | Table of organizer's events — title, status, date, tickets sold, revenue, actions |
| `OrganizerEventStats` | Per-event stats — tickets sold per tier, gross revenue, commission, net revenue, payout status |
| `AttendeeTable` | Attendee list — name, email, phone, tier, quantity, purchase date — searchable, sortable |
| `PayoutStatusCard` | Per-event payout info — status, net amount, expected/completion date |
| `EventCreateStepper` | 6-step wizard shell — progress indicator, step navigation |
| `BasicInfoStep` | Step 1 — title, category, type, date, time, venue, address |
| `DescriptionStep` | Step 2 — RichTextEditor instance for event description |
| `BannerStep` | Step 3 — FileUpload for event banner image |
| `TicketTiersStep` | Step 4 — add/edit/remove ticket tier forms |
| `TicketTierForm` | Single tier form — name, price, quantity, description, sale window, per-order limit |
| `RefundPolicyStep` | Step 5 — plain text area for refund policy |
| `ReviewSubmitStep` | Step 6 — read-only summary of all steps, Edit links, Submit button |
| `OrganizerProfileForm` | Edit org name, contact name, phone, logo |
| `ChangePasswordForm` | Current password, new password, confirm password |

---

## Admin Panel

| Component | Responsibility |
|---|---|
| `AdminSidebar` | Navigation — Dashboard, Organizers, Events, Categories, Commission, Payouts, Analytics, Logout — with pending count badges |
| `AdminHeader` | Top bar — admin identity, page title |
| `OrganizerListTable` | Paginated organizer list — name, email, status, signup date, events count, actions |
| `OrganizerProfileView` | Full organizer detail — profile info, event history, status action buttons |
| `OrganizerStatusActions` | Contextual action buttons — Approve/Reject/Suspend/Ban/Reinstate/Unban per status |
| `EventModerationTable` | Paginated event list — title, organizer, category, date, status, actions |
| `EventAdminDetailView` | Full event detail for admin — banner, description, tiers, refund policy, moderation actions |
| `EventModerationActions` | Contextual action buttons — Approve/Reject/Take Down/Restore per status |
| `ReasonInputModal` | Reusable modal for entering rejection/suspension/ban/takedown reasons |
| `CategoryListTable` | Category list — name, status, event count, display order, actions |
| `CategoryForm` | Add/edit category — name, display order |
| `CommissionConfigForm` | Global commission type + rate + free events toggle |
| `EventCommissionOverride` | Per-event commission override toggle + type + rate |
| `CommissionHistoryLog` | Table of past global commission rate changes |
| `PayoutQueueTable` | Paginated payout queue — organizer, event, gross, commission, net, status, actions |
| `PayoutEntryDetail` | Single payout detail view — full breakdown, Mark as Processing / Completed actions |
| `AutoPayoutConfig` | Global auto-payout toggle + delay days input |
| `AnalyticsSummaryCards` | Platform-wide summary cards — events, tickets sold, revenue, commission |
| `EventBreakdownTable` | Per-event analytics table — sortable by tickets sold and revenue |
