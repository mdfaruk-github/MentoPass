# Unit of Work — Dependency & Build Order

---

## Dependency Graph

```
┌─────────────────────────────────┐
│         auth-system             │  ← Unit 1 — No dependencies
│  (login, JWT, password reset)   │
└────────────┬────────────────────┘
             │ all panels depend on this
    ┌────────┴──────────┐
    │                   │
    ▼                   ▼
┌──────────────┐    ┌──────────────────┐
│ admin-panel  │    │  organizer-panel  │
│  (Unit 2)    │    │    (Unit 3)       │
│              │───►│  needs categories │
│ sets up:     │    │  + commission     │
│ - categories │    │  from admin-panel │
│ - commission │    └────────┬─────────┘
└──────────────┘             │
                             │ events must exist
                             ▼
                    ┌─────────────────┐
                    │ public-website  │
                    │   (Unit 4)      │
                    │ reads events,   │
                    │ categories,     │
                    │ tiers           │
                    └────────┬────────┘
                             │ event detail page triggers checkout
                             ▼
                    ┌─────────────────┐
                    │ checkout-flow   │
                    │   (Unit 5)      │
                    │ orders, payment,│
                    │ QR tickets      │
                    └─────────────────┘
```

---

## Build Order

| Order | Unit | Depends On | Reason |
|---|---|---|---|
| 1 | `auth-system` | — | Foundation — all units need authentication |
| 2 | `admin-panel` | auth-system | Admin must configure categories and commission before organizers can work |
| 3 | `organizer-panel` | auth-system, admin-panel | Needs categories to exist; creates events that public site displays |
| 4 | `public-website` | organizer-panel | Needs approved events to display meaningful content |
| 5 | `checkout-flow` | public-website, organizer-panel | Needs events + ticket tiers + commission config to process orders |

---

## Parallel Build Opportunities

Once `auth-system` is complete, `admin-panel` and the auth-related parts of `organizer-panel` can be partially developed in parallel. However, `organizer-panel` event creation requires categories from `admin-panel` to be seeded first.

`public-website` static layout (Navbar, Footer, page shells) can be built in parallel with `organizer-panel` — only the data-fetching parts require events to exist.
