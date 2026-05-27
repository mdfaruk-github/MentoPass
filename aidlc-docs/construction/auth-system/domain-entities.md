# Unit 1 — Auth System — Domain Entities

> Database tables owned by this unit.
> All other units reference these tables but do not modify their structure.

---

## Entity Overview

| Table | Owner | Description |
|---|---|---|
| `organizers` | auth-system | Organizer accounts — auth + profile |
| `admins` | auth-system | Admin accounts — platform operators |
| `password_reset_tokens` | auth-system | Laravel built-in — organizer reset tokens |
| `personal_access_tokens` | auth-system | Sanctum built-in — issued auth tokens |

---

## `organizers`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `BIGINT` | PK, auto-increment | |
| `name` | `VARCHAR(255)` | NOT NULL | Full name of organizer contact person |
| `email` | `VARCHAR(255)` | NOT NULL, UNIQUE | Login email — immutable after registration |
| `email_verified_at` | `TIMESTAMP` | NULLABLE | NULL until email verified |
| `password` | `VARCHAR(255)` | NOT NULL | bcrypt hash — never plain text |
| `organization_name` | `VARCHAR(255)` | NOT NULL | Display name of the organization |
| `phone` | `VARCHAR(20)` | NULLABLE | Contact phone number |
| `website` | `VARCHAR(255)` | NULLABLE | Organization website URL |
| `logo_path` | `VARCHAR(255)` | NULLABLE | Relative path in R2: `organizers/logos/filename.webp` |
| `bio` | `TEXT` | NULLABLE | Short organization description |
| `status` | `VARCHAR(20)` | NOT NULL, DEFAULT `'active'` | Values: `active`, `banned` |
| `banned_at` | `TIMESTAMP` | NULLABLE | Set when status changes to `banned` |
| `ban_reason` | `TEXT` | NULLABLE | Required when banning (REQ-008) |
| `unbanned_at` | `TIMESTAMP` | NULLABLE | Set when status changes back to `active` |
| `unban_reason` | `TEXT` | NULLABLE | Required when unbanning (REQ-008) |
| `remember_token` | `VARCHAR(100)` | NULLABLE | Laravel standard |
| `created_at` | `TIMESTAMP` | NOT NULL | |
| `updated_at` | `TIMESTAMP` | NOT NULL | |
| `deleted_at` | `TIMESTAMP` | NULLABLE | Soft delete — banned organizers are never hard-deleted |

**Indexes:**
| Index | Columns | Type |
|---|---|---|
| `organizers_email_unique` | `email` | UNIQUE |
| `organizers_status_index` | `status` | INDEX |

**Notes:**
- Soft deletes (`deleted_at`) — organizer accounts and their events must be preserved for audit and payout history
- `status` drives ban/unban logic in REQ-008 — `banned` organizers cannot login
- `logo_path` stores relative path only — full URL constructed in API Resource via R2 base URL
- **MVP-1 scope decision:** Organizer approval workflow (`pending` status, admin approve/reject) is deferred to MVP-2. Newly registered organizers are immediately `active` and can create events. Status values in MVP-1: `active`, `banned` only.

---

## `admins`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `BIGINT` | PK, auto-increment | |
| `name` | `VARCHAR(255)` | NOT NULL | Admin display name |
| `email` | `VARCHAR(255)` | NOT NULL, UNIQUE | Login email |
| `password` | `VARCHAR(255)` | NOT NULL | bcrypt hash |
| `remember_token` | `VARCHAR(100)` | NULLABLE | Laravel standard |
| `created_at` | `TIMESTAMP` | NOT NULL | |
| `updated_at` | `TIMESTAMP` | NOT NULL | |

**Indexes:**
| Index | Columns | Type |
|---|---|---|
| `admins_email_unique` | `email` | UNIQUE |

**Notes:**
- No soft delete — admin accounts are managed directly in DB for MVP-1
- No self-registration — admin accounts seeded via `DatabaseSeeder`
- Separate table from `organizers` — fully isolates admin auth (A01)

---

## `password_reset_tokens`

> Laravel built-in table. Do not modify structure.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `email` | `VARCHAR(255)` | PK | Organizer email the reset was requested for |
| `token` | `VARCHAR(255)` | NOT NULL | bcrypt hash of the reset token — never plain text |
| `created_at` | `TIMESTAMP` | NULLABLE | Used to enforce 60-minute TTL |

**Notes:**
- One row per email — requesting a new reset overwrites the previous token
- Token is single-use — deleted immediately after password is reset
- TTL enforced via `PASSWORD_RESET_TIMEOUT=3600` in `.env`
- Used for organizer reset only — admin password reset handled outside platform in MVP-1

---

## `personal_access_tokens`

> Sanctum built-in table. Do not modify structure.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `BIGINT` | PK, auto-increment | |
| `tokenable_type` | `VARCHAR(255)` | NOT NULL | Polymorphic model class: `App\Models\Organizer` or `App\Models\Admin` |
| `tokenable_id` | `BIGINT UNSIGNED` | NOT NULL | ID of the organizer or admin |
| `name` | `VARCHAR(255)` | NOT NULL | Token label: `organizer-auth` or `admin-auth` |
| `token` | `VARCHAR(64)` | NOT NULL, UNIQUE | SHA-256 hash of the actual token — never plain text |
| `abilities` | `TEXT` | NULLABLE | JSON array of token abilities — `["*"]` for full access |
| `last_used_at` | `TIMESTAMP` | NULLABLE | Updated on each authenticated request |
| `expires_at` | `TIMESTAMP` | NULLABLE | Set to 2 hours from issue time |
| `created_at` | `TIMESTAMP` | NOT NULL | |
| `updated_at` | `TIMESTAMP` | NOT NULL | |

**Indexes:**
| Index | Columns | Type |
|---|---|---|
| `personal_access_tokens_token_unique` | `token` | UNIQUE |
| `personal_access_tokens_tokenable` | `tokenable_type`, `tokenable_id` | INDEX |

**Notes:**
- On logout: the token row is deleted — revocation is immediate (A07)
- On login: any existing tokens for the user are deleted before issuing a new one — no token accumulation
- `expires_at` enforces 2-hour TTL server-side — expired tokens rejected by Sanctum middleware

---

## Entity Relationships (Auth Scope)

```
organizers ──< personal_access_tokens (tokenable)
admins     ──< personal_access_tokens (tokenable)
organizers ──< password_reset_tokens (by email)
```

These entities are referenced by other units:
- `organizer-panel` → `organizers.id` (FK on events, payouts)
- `admin-panel` → `admins.id` (FK on audit actions)
- `checkout-flow` → `organizers.id` (FK on payout calculations)
