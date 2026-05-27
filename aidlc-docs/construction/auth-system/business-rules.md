# Unit 1 — Auth System — Business Rules

> Extracted from REQ-005 (Organizer Auth & Profile) and REQ-008 (Admin Organizer Management).
> These rules are the single source of truth for auth logic in code.

---

## Organizer Registration

| Rule | Detail |
|---|---|
| BR-001 | Email must be unique across the `organizers` table — duplicate email returns 422 |
| BR-002 | Password minimum length: 8 characters |
| BR-003 | `organization_name` is required — cannot register without it |
| BR-004 | Newly registered organizers have `status = active` by default |
| BR-005 | Email verification is not required to login in MVP-1 — `email_verified_at` column reserved for future use |

---

## Organizer Login

| Rule | Detail |
|---|---|
| BR-006 | Organizers with `status = banned` cannot login — return 401 with generic message only |
| BR-007 | Failed login never reveals whether the email exists or the password is wrong — response always: `"Invalid credentials"` |
| BR-008 | Rate limit: maximum 5 login attempts per minute per IP — 429 response after limit exceeded |
| BR-009 | On successful login: all existing tokens for that organizer are deleted before issuing a new one — no token accumulation |
| BR-010 | Issued token TTL: 2 hours — expired tokens rejected server-side by Sanctum middleware |

---

## Organizer Logout

| Rule | Detail |
|---|---|
| BR-011 | Logout deletes the current token from `personal_access_tokens` immediately — revocation is instant |
| BR-012 | Frontend clears the `sanctum_token` cookie on logout regardless of API response |

---

## Organizer Password Reset

| Rule | Detail |
|---|---|
| BR-013 | Forgot-password endpoint always returns the same success message whether the email exists or not — prevents account enumeration (A04) |
| BR-014 | Rate limit: maximum 3 reset requests per hour per IP — 429 response after limit exceeded |
| BR-015 | Reset token TTL: 60 minutes from time of request |
| BR-016 | Reset token is single-use — deleted from `password_reset_tokens` immediately on first use |
| BR-017 | New reset request for the same email overwrites any existing pending token |
| BR-018 | Reset URL is generated server-side using `APP_URL` — never constructed from user-supplied `Host` header (prevents password reset poisoning) |
| BR-019 | After successful password reset the organizer is NOT automatically logged in — must login manually |

---

## Organizer Profile

| Rule | Detail |
|---|---|
| BR-020 | Organizer can update: `name`, `organization_name`, `phone`, `website`, `logo_path`, `bio` |
| BR-021 | Email is immutable after registration — cannot be changed in MVP-1 |
| BR-022 | Password change requires current password to be provided and verified before accepting new password |

---

## Organizer Ban / Unban (REQ-008)

| Rule | Detail |
|---|---|
| BR-023 | Only admin can ban or unban an organizer |
| BR-024 | Ban requires a reason — `ban_reason` cannot be empty |
| BR-025 | On ban: organizer `status` set to `banned`, `banned_at` recorded, all active tokens for that organizer deleted immediately |
| BR-026 | Banned organizer's existing events are deactivated but not deleted |
| BR-027 | Unban requires a reason — `unban_reason` cannot be empty |
| BR-028 | On unban: organizer `status` set to `active`, `unbanned_at` and `unban_reason` recorded |
| BR-029 | On unban: organizer's events remain deactivated — admin must re-approve each event individually |

---

## Admin Auth

| Rule | Detail |
|---|---|
| BR-030 | Admin accounts cannot self-register — created via `DatabaseSeeder` only |
| BR-031 | Admin login uses a separate guard (`admin`) against the `admins` table — admin token cannot access organizer-protected endpoints and vice versa |
| BR-032 | Rate limit: maximum 5 login attempts per minute per IP on admin login endpoint |
| BR-033 | Admin password reset is handled outside the platform in MVP-1 — no forgot-password flow for admin |
| BR-034 | Admin logout deletes the current token immediately — same revocation behavior as organizer |

---

## Source Mapping

| Rule(s) | Source |
|---|---|
| BR-001 to BR-022 | REQ-005 — Organizer Auth & Profile |
| BR-023 to BR-029 | REQ-008 — Admin Organizer Management |
| BR-030 to BR-034 | REQ-008 — Admin Auth section |
