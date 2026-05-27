# Unit 4 — Public Website — Frontend Components

> Component tree, props, state, and design spec for this unit's UI.

---

## Home Page (`app/page.tsx`)

### Component Tree

```
app/page.tsx  (Server Component)
├── HeroSlider             (Client — carousel state)
├── CategoryPills          (Server or Client — navigation links)
├── EventCard × N          (Server — renders event data)
├── WhatWeOfferSection     (Server — static, no data fetch)
└── Footer                 (Server — fetches site_settings)
```

---

## `WhatWeOfferSection`

**File:** `components/public/WhatWeOfferSection.tsx`
**Type:** Server Component (no state, no interactivity — Tailwind hover handles the lift)

### Purpose
Communicates the platform's core value propositions to both attendees and organizers before they browse events. Builds trust at first scroll.

### Section Title
`"Why MentoPass?"` — canonical title. Do not substitute alternate options during implementation.

### Props
None — all data is hardcoded inside the component.

### Layout
Two labeled sub-rows within a single section:

```
Section: "Why MentoPass?"
│
├── Row label: "For Attendees"
│   └── Cards 1–4  (2×2 grid on desktop, stacks on mobile)
│
└── Row label: "For Organizers"
    └── Cards 5–6  (2 columns on desktop, stacks on mobile)
```

**Alternative:** Single unified 6-card grid (3×2 desktop) with no sub-labels — acceptable if the labeled layout adds visual complexity. Decide at implementation time and note the decision in `decisions.md`.

### Responsive Grid
| Breakpoint | Columns |
|---|---|
| Desktop `> 1024px` | 3 columns |
| Tablet `769–1024px` | 2 columns |
| Mobile `≤ 768px` | 1 column |

### Card Data (hardcoded — do not fetch from API)

```typescript
const OFFER_CARDS = [
  // For Attendees
  {
    id: 1,
    audience: 'attendee',
    icon: 'ClipboardList',        // Lucide icon name
    title: 'Instant Registration',
    description: 'Register for any event in minutes. Simple form, no hassle, no account required for basic purchases.',
  },
  {
    id: 2,
    audience: 'attendee',
    icon: 'Mail',
    title: 'Ticket Delivered to Your Inbox',
    description: 'Your ticket arrives instantly via email right after payment — no waiting, no printing needed.',
  },
  {
    id: 3,
    audience: 'attendee',
    icon: 'ShieldCheck',
    title: 'Secure Payment Gateway',
    description: 'Pay safely using bKash, Nagad, or card. Every transaction is encrypted and protected.',
  },
  {
    id: 4,
    audience: 'attendee',
    icon: 'QrCode',
    title: 'MentoPass QR Ticket',
    description: 'Your unique QR code is your entry pass. Show it at the venue — fast, paperless, fraud-proof.',
  },
  // For Organizers
  {
    id: 5,
    audience: 'organizer',
    icon: 'BarChart2',
    title: 'Organizer Dashboard',
    description: 'Real-time sales tracking, attendee lists, revenue insights — everything organizers need to run a successful event.',
  },
  {
    id: 6,
    audience: 'organizer',
    icon: 'Wallet',
    title: 'Guaranteed Payouts',
    description: 'Organizers receive their earnings directly to their account. Transparent, on-time, zero risk.',
  },
] as const;
```

### Card Design Spec

```
┌─────────────────────────────┐
│  [Icon — colorful, 32px]    │  ← outlined style, --color-primary or accent color
│                             │
│  Bold Title                 │  ← font-semibold, 1 line max
│                             │
│  Description text here.     │  ← text-sm, text-muted, 2–3 lines max
│  Two to three lines max.    │
└─────────────────────────────┘
```

- **Background:** white card, subtle border (`--color-border`)
- **Padding:** `p-6` (24px)
- **Border radius:** `rounded-2xl`
- **Shadow:** `shadow-sm` default → `shadow-md` on hover
- **Hover transform:** `hover:-translate-y-1` — lift effect
- **Transition:** `transition-all duration-200`
- **Icon container:** small colored circle or square behind icon — or bare icon with `--color-primary` stroke
- **Touch devices:** hover lift is naturally suppressed (no `:hover` on touch)

### Audience Label Style
- Small uppercase tracking-wide label above each row: `"FOR ATTENDEES"` / `"FOR ORGANIZERS"`
- Color: `--color-text-muted`
- Font size: `text-xs` with `tracking-widest uppercase`

### No API Call
This component must not call any API endpoint. It renders entirely from the hardcoded `OFFER_CARDS` constant. Any change to card copy requires a code commit.

---

## Other Components

> To be documented as each component is built or refined.
