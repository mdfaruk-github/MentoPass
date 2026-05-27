# Unit 1 — Auth System — NFR Requirements

> Non-functional requirements: security (OWASP), performance, and constraints.
> Completed before tech stack decisions to ensure security drives design choices.

---

## OWASP Top 10 (2021) — Auth System Analysis

| # | Vulnerability | Applies | Mitigation Requirement |
|---|---|---|---|
| A01 | Broken Access Control | ✅ Yes | Admin and organizer guards must be fully isolated — admin token must not work on organizer endpoints and vice versa. Every protected route validated server-side on every request. |
| A02 | Cryptographic Failures | ✅ Yes | Passwords hashed with bcrypt. Tokens stored in `httpOnly` cookie only — never `localStorage`. Password reset tokens hashed in DB before storing. All traffic over HTTPS in production. |
| A03 | Injection | ✅ Low | Eloquent ORM used exclusively — parameterized queries by default. No raw SQL in auth flows. |
| A04 | Insecure Design | ✅ Yes | Account enumeration prevention: login returns generic "Invalid credentials" (never "email not found" or "wrong password"). Reset endpoint always returns same success message regardless of whether email exists. Reset tokens are single-use and invalidated immediately on use. |
| A05 | Security Misconfiguration | ✅ Yes | Cookie flags: `httpOnly`, `Secure` (production only), `SameSite=Lax`. CORS allows only frontend origin in dev. Stack traces never exposed in production responses. |
| A06 | Vulnerable Components | ⚠️ Low | Laravel Sanctum and PHP 8.3+ are actively maintained. Keep dependencies updated. |
| A07 | Identification & Authentication Failures | ✅ Yes | Rate limit login: 5 attempts / minute / IP. Rate limit forgot-password: 3 requests / hour / IP. Minimum password length: 8 characters. Reset token TTL: 60 minutes. Logout must revoke token server-side. |
| A08 | Software & Data Integrity | ➖ N/A | No software update or deserialization in auth scope. |
| A09 | Security Logging & Monitoring | ✅ Yes | Log failed login attempts (hashed IP, timestamp, email attempted). Log successful logins. Log password reset requests. Never log raw tokens or passwords. |
| A10 | SSRF | ➖ N/A | No outbound HTTP requests in auth flow. |

---

## Additional Auth-Specific Vulnerabilities

| Vulnerability | Mitigation Requirement |
|---|---|
| Timing attacks | Use Laravel's `Hash::check()` for password comparison — constant-time by default |
| Password reset poisoning | Reset URL generated server-side from `APP_URL` — never from user-supplied `Host` header |
| Mass assignment | `$fillable` defined explicitly on all auth models — never use `$guarded = []` |
| Token leakage in logs | Tokens and passwords must never appear in Laravel logs or error responses |
| Brute force on reset token | Reset token is a hashed random string — not guessable; expires in 60 minutes, single-use |

---

## Performance Requirements

| Requirement | Target |
|---|---|
| Login response time | < 500ms (bcrypt is intentionally slow — acceptable) |
| Token validation on protected routes | < 50ms (Sanctum DB lookup — indexed) |
| Password reset email delivery | < 30 seconds via Resend |
