# MentoPass — Business Requirements Document (BRD)
> Version: 1.0 | Status: MVP-1 Defined | Prepared via: Claude.ai (claude.ai discussion summary)

---

## 1. Project Overview

**MentoPass** is a multi-organizer event ticketing platform — similar to Tickify (tickify.live) — where any event organizer can list events, a platform admin controls approvals and revenue settings, and clients discover and purchase tickets.

### Vision
A clean, scalable, Bangladesh-focused event ticketing platform where organizers self-onboard, submit events for approval, and clients buy tickets with QR code delivery — all under a single platform with configurable commission management.

### Reference Platform
- Tickify (https://tickify.live) — studied for UX patterns, event page layout, ticket tier card design, and event listing grid.

---

## 2. User Groups

There are **three distinct user groups**:

| # | User Group | Description |
|---|---|---|
| 1 | **Platform Admin** | Owner/operator (Faruk). Full platform control. |
| 2 | **Event Organizers** | Third-party organizations who list and manage events. |
| 3 | **Clients (Participants)** | End users who browse events and purchase tickets. |

---

## 3. Key Decisions Log

All major product decisions finalized during requirements discussion:

| # | Decision | Choice |
|---|---|---|
| 1 | Event types | All types — Concert, Workshop, Conference, Marathon, Festival, Symposium, etc. |
| 2 | Organizer onboarding | Self-signup → Admin approval required |
| 3 | Revenue model | % commission OR fixed amount per ticket — **configurable** by admin (globally or per event) |
| 4 | Payout model | **Configurable**: Hold & Payout (after event) OR Direct Split at source |
| 5 | Free events | **Configurable** — admin can allow or disable platform-wide |
| 6 | Refund policy | Organizer sets policy per event; Admin can override |
| 7 | Event categories | Admin manages a fixed category list |
| 8 | Event page layout | Single scrollable page with sticky anchor navigation |
| 9 | Rich text editor | Advanced editor — supports images, tables, YouTube embeds (e.g. TipTap or Quill) |
| 10 | Dynamic sections | Deferred to MVP-2 |
| 11 | MentoPass wallet (Tickipass) | Deferred to MVP-2 |

---

## 4. Full Platform Scope (All MVPs)

### 4.1 Public Website — Client Facing
1. Home Page
2. Events Listing Page
3. Event Detail Page
4. Checkout & Payment Flow
5. Client Auth (signup, login, profile)
6. MentoPass Wallet / Digital Ticket (QR)

### 4.2 Organizer Panel
7. Organizer Auth & Profile Setup
8. Event Creation (multi-step form + section builder + rich text)
9. Organizer Dashboard (sales, revenue, attendees)
10. Payout & Revenue View
11. QR Check-in Scanner Tool

### 4.3 Admin Panel
12. Organizer Management (approve, suspend, ban)
13. Event Moderation (approve, reject, take down)
14. Category Management
15. Dynamic Section Type Management
16. Revenue & Commission Configuration
17. Payout Management
18. Platform Analytics
19. Site Content Management

---

## 5. MVP-1 Scope

### 5.1 In Scope

#### 🌐 Public Website (3 Pages)

**Home**
- Hero banner / featured event slider
- Event category pills (visual filter shortcuts)
- Upcoming events grid (card: banner, title, venue, date, price from, status badge)
- Footer (contact info, links, payment method logos)

**Events**
- Full event listing page
- Filter: by Category, by Status (Live / Upcoming / Closed / Done)
- Keyword search
- Event cards: banner, title, venue, date/time, starting price, status badge

**Contact Us**
- Contact form (name, email, message)
- Platform address, phone, email display

---

#### 📄 Event Detail Page

Structured as a **single scrollable page** with **sticky anchor navigation**:

```
[Sticky Nav] → About · Schedule · Tickets  (anchors scroll to sections)
```

**1. Hero Banner**
- Full-width event banner image

**2. Event Identity Bar**
- Event title (large, bold)
- 📍 Venue · 📅 Date · 🕐 Time
- Status badge: Live / Upcoming / Closed / Done
- "Organized by" — organizer name + logo
- Sticky "Buy Ticket Now!" CTA button (visible while scrolling)

**3. Event Description**
- Advanced rich text output
- Supports: headings, bold, bullets, images, tables, YouTube embeds
- Written by organizer during event creation

**4. Ticket Section — "Ticket Details & Price"**
- Multiple ticket tier cards displayed in a responsive grid (3 columns desktop, 1 mobile)
- Each card contains:
  - Tier name (e.g., "Early Bird – General", "Day 1: General Entry", "Champion's Circle")
  - Price (৳ amount; ৳0 for free)
  - Optional description / mini schedule (rich text, bullets)
  - Optional sale window (e.g., early bird end date)
  - Quantity remaining indicator
  - "Buy Now" button → green when available
  - "Sold Out!" button → red/muted when quantity = 0
- Per-order quantity limit (configurable per tier)

**5. Registration & Payment Flow**
- Click "Buy Now" on a tier → Registration modal/page
- Form fields: Full Name, Email, Phone (+ any custom fields organizer defines)
- Order summary: tier name, quantity, unit price, total
- Payment gateway selection (bKash / Nagad / Card — TBD gateway)
- On success:
  - Ticket delivered via email with unique QR code
  - Order confirmation page shown

---

#### 🏢 Organizer Panel

**Auth**
- Signup: org name, contact person name, email, password, phone, logo upload
- Login
- Profile edit

**Event Creation Form (Multi-step)**
- Step 1 — Basic Info: Title, Category, Event Type, Date, Time, Venue, Address
- Step 2 — Description: Advanced rich text editor (TipTap / Quill)
- Step 3 — Banner: Upload banner image
- Step 4 — Ticket Tiers:
  - Add multiple tiers
  - Per tier: Name, Price, Total Quantity, Description (optional), Sale Start/End (optional), Per-order limit (optional)
- Step 5 — Refund Policy: text field (organizer writes their policy)
- Step 6 — Review & Submit for Admin Approval

**My Events**
- List of all events with status: Pending / Approved / Rejected / Live / Ended
- Edit event (only before approval)
- View rejection reason (if rejected by admin)

**Organizer Dashboard (per event)**
- Tickets sold count
- Revenue earned (after platform commission)
- Attendee list (name, email, phone, ticket tier, purchase date)
- Download attendee list as CSV

---

#### 🛡️ Admin Panel

**Auth**
- Pre-seeded admin account (no public signup)
- Secure login

**Organizer Management**
- List of all organizers (all active — no pending state in MVP-1)
- View organizer profile (org name, email, phone, logo, bio, website, joined date)
- ~~Approve / Reject organizer signup~~ → MVP-2
- ~~Suspend or ban organizer account~~ → MVP-2

> **MVP-1 decision:** Organizers are automatically set to `active` on signup. No admin approval flow. Approval/suspension workflow deferred to MVP-2.

**Event Moderation**
- List of all submitted events awaiting approval
- Review event details (title, banner, description, ticket tiers, refund policy)
- Approve → event goes live
- Reject → with reason (shown to organizer)
- Take down a live event (emergency)

**Category Management**
- Add, edit, enable/disable event categories
- Categories used in event creation and public filters

**Commission Configuration**
- Set global default: % or fixed amount per ticket
- Override per individual event
- Toggle: Allow free events (yes/no) — platform-wide

**Payout Management**
- Per organizer: set payout mode (Hold & Payout / Direct Split)
- Hold & Payout queue: Pending → Processed → Completed
- Trigger manual payout or set auto-payout (X days after event)
- Organizer sees their pending payout balance in their dashboard

**Basic Analytics**
- Total events (live, upcoming, ended)
- Total tickets sold (platform-wide)
- Total revenue collected
- Total commission earned
- Per-event breakdown

---

### 5.2 Out of Scope — MVP-1

| Feature | Planned For |
|---|---|
| Organizer approval / rejection flow (admin reviews signup before activation) | MVP-2 |
| Organizer suspend / ban | MVP-2 |
| Dynamic sections (Speakers, Sponsors, Artists, Schedule cards, Judges, Volunteers, FAQs, Partners, Award Categories) | MVP-2 |
| MentoPass digital wallet / Tickipass (QR ticket viewer in-app) | MVP-2 |
| QR check-in scanner tool for organizers | MVP-2 |
| Client-side refund request flow | MVP-2 |
| WhatsApp ticket delivery | MVP-2 |
| Waitlist per ticket tier | MVP-2 |
| Activities section | Post-MVP |
| Merchandise / Merch store | Post-MVP |
| Multi-language support | Post-MVP |

---

## 6. MVP-2 Additions (Planned)

### 6.1 Dynamic Event Page Sections

Organizers can add optional sections to their event page from an admin-managed master list. Sections are rendered one after another (scrollable), in organizer-defined order.

**Available Section Types:**

| Section | Card Contains | Used For |
|---|---|---|
| Speakers | Photo, Name, Title, Organization, Topic | Conferences, Seminars |
| Artists / Performers | Photo, Name, Genre/Role, Bio | Concerts, Festivals |
| Sponsors | Logo, Name, Tier (Gold/Silver/Bronze), Website | Any large event |
| Guests of Honor | Photo, Name, Title | Award ceremonies, Galas |
| Judges | Photo, Name, Designation, Organization | Competitions, Hackathons |
| Volunteers | Photo, Name, Role | Marathons, Festivals |
| Organizers / Team | Photo, Name, Role, Contact | Any event |
| Award Categories | Award name, Description, Winner (optional) | Award ceremonies |
| Schedule / Agenda | Time slot, Title, Speaker/Host | Conferences, Workshops |
| FAQs | Question, Answer pairs (accordion) | Any event |
| Partners | Logo, Name, Website link | Any event |

**Admin controls:** Add new section types, rename, enable/disable, mark as required for specific categories.

**Organizer controls:** Pick which sections to include, add entries per section, drag to reorder.

### 6.2 MentoPass Wallet
- Client profile page with all purchased tickets
- Each ticket shows: event name, date, venue, tier, unique QR code
- No PDF needed — QR displayed directly on screen

### 6.3 QR Check-in Tool
- Mobile-friendly page for organizers
- Scan attendee QR → validate → mark as checked in
- Real-time attendee count

### 6.4 Refund Request Flow
- Client submits refund request per ticket
- Organizer reviews and approves/rejects
- Admin can override

---

## 7. Event Detail Page — Full Structure Reference

```
┌─────────────────────────────────────────────┐
│           HERO BANNER (full width)          │
│         [Organized by: logo + name]         │
├─────────────────────────────────────────────┤
│ Event Title                  [Buy Ticket!]  │
│ 📍 Venue  📅 Date  🕐 Time  🔴 Live         │
├─────────────────────────────────────────────┤
│ [Sticky Anchor Nav: About · Tickets]        │
├─────────────────────────────────────────────┤
│ ABOUT / EVENT DESCRIPTION                   │
│ (Advanced rich text — images, bullets,      │
│  tables, YouTube embeds)                    │
├─────────────────────────────────────────────┤
│ DYNAMIC SECTIONS (MVP-2)                    │
│ e.g. Speakers · Sponsors · Schedule         │
├─────────────────────────────────────────────┤
│ TICKET DETAILS & PRICE                      │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐     │
│ │ Tier 1   │ │ Tier 2   │ │ SOLD OUT │     │
│ │ ৳ 1700   │ │ ৳ 2000   │ │ ৳ 5500   │     │
│ │[Buy Now] │ │[Buy Now] │ │[Sold Out]│     │
│ └──────────┘ └──────────┘ └──────────┘     │
└─────────────────────────────────────────────┘
```

---

## 8. Revenue & Payout Flow

```
Client pays full ticket price
         ↓
Platform collects payment via gateway
         ↓
Commission deducted (% or fixed — admin configured)
         ↓
         ├── Hold & Payout Mode:
         │   Organizer balance accumulates → admin triggers payout after event
         │
         └── Direct Split Mode:
             Gateway splits at source — organizer receives net instantly
```

**Commission Configuration:**
- Global default rate (applies to all events)
- Per-event override (admin can set a different rate for specific events)
- Commission type: Percentage (e.g., 5%) or Fixed (e.g., ৳50 per ticket)
- Free event toggle: admin enables/disables platform-wide

---

## 9. Tech Stack (To Be Finalized in Inception Phase)

| Layer | Recommended | Notes |
|---|---|---|
| Frontend | Next.js | SEO for public event pages |
| Backend | NestJS | Structured, scalable, role-based |
| Database | PostgreSQL | Relational — events, tickets, users, orders |
| Auth | JWT + Role-based | 3 user roles |
| File Storage | AWS S3 | Banners, logos |
| Email | Resend or Nodemailer | QR ticket delivery |
| Rich Text | TipTap or Quill | Advanced editor |
| Payment Gateway | TBD (bKash / Nagad / SSLCommerz / ShurjoPay) | Bangladesh market |
| Hosting | Vercel (FE) + Railway/Render (BE) | Fast deployment |

---

## 10. How to Continue with Claude Code (AI-DLC)

This project follows the **AWS AI-Driven Development Lifecycle (AI-DLC)** methodology.

### Setup Steps
1. Install Claude Code VS Code extension
2. Download AI-DLC workflow rules from: https://github.com/awslabs/aidlc-workflows
3. Place rules in your project:
```
mentopass/
├── .claude/
│   ├── aws-aidlc-rules/
│   └── aws-aidlc-rule-details/
├── aidlc-docs/
│   └── BRD.md          ← this file
└── CLAUDE.md           ← project context summary
```

### Starting Prompt for Claude Code
Once set up, open Claude Code in VS Code and type:

```
Using AI-DLC, I want to build MentoPass — a multi-organizer 
event ticketing platform. Full requirements are in aidlc-docs/BRD.md. 
Start with the Inception phase. This is a greenfield project.
```

### AI-DLC Phases for MentoPass
- **Inception** ✅ (mostly done — this BRD is the output)
  - Requirements defined
  - User groups identified
  - MVP-1 scope locked
  - Key decisions logged
- **Construction** → Next (Claude Code will propose architecture, domain models, code)
- **Operations** → Later (deployment, CI/CD, infra as code)

---

## 11. Glossary

| Term | Meaning |
|---|---|
| MentoPass | The platform name |
| Organizer | Event organizer who lists events |
| Client | End user / participant who buys tickets |
| Admin | Platform owner (Faruk) |
| Ticket Tier | A category of ticket (e.g., Early Bird, VIP, General) |
| Hold & Payout | Admin holds revenue, pays organizer after event |
| Direct Split | Gateway splits payment at source instantly |
| Dynamic Section | Optional event page sections (Speakers, Sponsors etc.) — MVP-2 |
| MentoPass Wallet | In-app QR ticket viewer — MVP-2 |
| AI-DLC | AWS AI-Driven Development Lifecycle methodology |
| Bolt | AI-DLC term for a short, intense work cycle (hours/days) |

---

*BRD Version 1.0 — Generated from requirements discussion on Claude.ai*
*Continue development using Claude Code in VS Code with AI-DLC workflow*
