# Unit 3 — Organizer Panel — Frontend Components

---

## Event List Page
`app/organizer/dashboard/events/page.tsx`

### Event Card
Each event renders as a `Card` with two zones:

**Top row** — thumbnail + info (title, status badge, date, venue, category)

**Bottom action bar** — `border-t bg-slate-50/60 px-4 py-2.5`
| Button | Style | Condition | Action |
|--------|-------|-----------|--------|
| Stats | Dark slate filled pill (`bg-slate-600 text-white rounded-full`) | Always | Navigate to `/organizer/dashboard/events/[id]` |
| Edit Event | Blue filled pill (`bg-blue-600 text-white rounded-full`) | `pending` or `rejected` only | Navigate to `/organizer/dashboard/events/[id]/edit` |

---

## Per-Event Stats Page
`app/organizer/dashboard/events/[id]/page.tsx`

### Data fetched
```
GET /organizer/events/[id]          → event details + ticket tiers
GET /organizer/events/[id]/stats    → total_registered, gross_revenue, payable_to_mentopass,
                                       commission_type, commission_value, tier_stats[]
GET /organizer/events/[id]/registrations → registrations[]
```

### Stat Cards (3-column grid)
| Card | Value | Sub-label |
|------|-------|-----------|
| Total Registered | `stats.total_registered` | "approved + confirmed" |
| Gross Revenue | `৳{stats.gross_revenue}` | "total payments received" |
| Payable to MentoPass | `৳{stats.payable_to_mentopass}` | "{value}% commission" or "৳{value} per registration" |

Icons: Users (blue), currency circle (green), credit card (orange)

### Ticket Tiers Section
`Card` with `divide-y` rows. Per tier:
- Left: tier name (bold) + `{sold} sold · {remaining} remaining`
- Right: price (bold) + `৳{revenue} received` (green, font-medium)

### Registrations Section (inline)
Rendered below Ticket Tiers on the same page. No separate route navigation.

**Header row:** "Registrations" title + Export Excel button (`bg-green-600`)

**Filter tabs:** `All · Pending · Approved · Rejected` (no Confirmed tab)
- Active tab: `border-b-2 border-primary text-primary`
- Count shown in brackets next to each label

**Registration card** per filtered row:
- Left: name + status badge, email/phone, designation/org, tier, registered_at
- Right: Payment Proof box (method, TXN, sender number, bank, amount, date, screenshot link)
- Actions (pending only): Approve (green) + Reject (red/outline) buttons

**Export Excel** (`xlsx` package, client-side):
- Triggered by button click
- Exports currently filtered `registrations` array
- 14 columns: Name, Email, Phone, Designation, Organization, Ticket Tier, Status, Payment Method, Transaction No., Sender Number, Bank Name, Amount Paid (৳), Payment Date, Registered At
- Filename: `{event.title} - Registrations - {filterLabel} - {today}.xlsx`

---

## Interfaces

```typescript
interface EventStats {
  total_registered:      number
  gross_revenue:         number
  payable_to_mentopass:  number
  commission_type:       'percentage' | 'fixed'
  commission_value:      number
  tier_stats: {
    id:             number
    name:           string
    price:          number
    quantity_total: number
    quantity_sold:  number
    available:      number
    revenue:        number
  }[]
}
```
