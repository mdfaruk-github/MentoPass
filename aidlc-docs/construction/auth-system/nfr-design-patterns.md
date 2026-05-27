# Unit 1 — Auth System — NFR Design Patterns

> How each security and performance requirement from nfr-requirements.md is implemented.
> Each pattern maps directly to one or more OWASP mitigations.

---

## Pattern 1 — Two-Layer Auth Protection

**Addresses:** A01 Broken Access Control

Neither layer alone is sufficient. Both must be present.

```
Request to /organizer/dashboard
        │
        ▼
┌─────────────────────────────┐
│  Layer 1: middleware.ts     │  ← Next.js edge — checks cookie exists
│  (frontend gate)            │    No cookie → redirect to /organizer/login
└────────────┬────────────────┘    Cookie present → allow request through
             │
             ▼
┌─────────────────────────────┐
│  Layer 2: auth:sanctum      │  ← Laravel — validates token against DB
│  (backend gate)             │    Invalid/expired → 401 Unauthenticated
└────────────┬────────────────┘    Valid → allow controller execution
             │
             ▼
        Controller runs
```

**Why both are needed:**
- `middleware.ts` alone: frontend JS can be bypassed — attacker calls API directly
- `auth:sanctum` alone: unprotected Next.js pages still render sensitive UI before API fails

---

## Pattern 2 — httpOnly Cookie Token Flow

**Addresses:** A02 Cryptographic Failures (token storage)

Token never touches browser JavaScript at any point in its lifecycle.

```
1. User submits login form
2. Next.js page POSTs credentials to Laravel API (public Axios, no token)
3. Laravel validates → issues Sanctum token → returns { token } in JSON body
4. Next.js page POSTs token to internal Route Handler: POST /api/auth/set-token
5. Route Handler stores token as httpOnly cookie (browser JS cannot read it)
6. For every subsequent API call:
   a. Axios interceptor calls GET /api/auth/get-token (internal Route Handler)
   b. Route Handler reads cookie server-side → returns { token }
   c. Axios attaches Authorization: Bearer {token} header
   d. Laravel validates token via auth:sanctum middleware
7. On logout: POST /api/auth/clear-token → Route Handler deletes cookie
```

**Cookie flags applied:**
```
httpOnly: true          ← JS cannot read (prevents XSS token theft)
Secure:   true (prod)   ← HTTPS only
SameSite: Lax           ← CSRF protection for cross-site requests
maxAge:   7200          ← 2 hours, matches Sanctum token TTL
```

---

## Pattern 3 — Guard Isolation

**Addresses:** A01 Broken Access Control

Two completely separate Sanctum guards backed by separate DB tables. A token issued for one guard is physically invalid for the other.

```
Organizer login → token stored in personal_access_tokens (tokenable_type = Organizer)
                → auth:sanctum resolves via 'organizers' provider
                → can only access routes under auth:sanctum (organizer guard)

Admin login     → token stored in personal_access_tokens (tokenable_type = Admin)
                → auth:admin resolves via 'admins' provider
                → can only access routes under auth:admin guard

Cross-guard attempt:
  Admin token on organizer route → auth:sanctum finds no matching Organizer → 401
  Organizer token on admin route → auth:admin finds no matching Admin → 401
```

---

## Pattern 4 — Account Enumeration Prevention

**Addresses:** A04 Insecure Design

Same response regardless of whether the email exists in the system.

```
Login:
  Case A — email not found:       401 "Invalid credentials"
  Case B — wrong password:        401 "Invalid credentials"
  Case C — banned organizer:      401 "Invalid credentials"
  ← attacker cannot distinguish between cases

Forgot Password:
  Case A — email not registered:  200 "If that email is registered, a reset link has been sent."
  Case B — email registered:      200 "If that email is registered, a reset link has been sent."
  ← attacker cannot enumerate registered emails

Implementation: Password::broker()->sendResetLink() handles both cases internally.
For login, never use separate "email not found" vs "wrong password" checks in response.
```

---

## Pattern 5 — Rate Limiting

**Addresses:** A07 Identification & Authentication Failures (brute force)

Applied at the route level via Laravel's built-in `throttle` middleware.

```php
// Different limits per endpoint sensitivity
throttle:5,1    → 5 requests per 1 minute per IP  (login endpoints)
throttle:3,60   → 3 requests per 60 minutes per IP (forgot-password)

// On limit exceeded: 429 Too Many Requests
// Retry-After header included automatically by Laravel
```

**Key: limits are per-IP, not per-account** — prevents distributed brute force as well as targeted attacks.

---

## Pattern 6 — Token Revocation

**Addresses:** A07 Identification & Authentication Failures (session management)

Three revocation triggers ensure tokens do not accumulate or persist when they should not.

```
Trigger 1 — Explicit logout:
  $organizer->currentAccessToken()->delete()
  → Only the current session token is deleted
  → Other devices are not affected

Trigger 2 — New login:
  $organizer->tokens()->delete()  ← all tokens deleted
  $organizer->createToken(...)    ← new token issued
  → Prevents token accumulation across multiple logins

Trigger 3 — Account banned:
  $organizer->tokens()->delete()  ← all tokens deleted immediately
  → Banned organizer is logged out from all devices instantly
```

---

## Pattern 7 — Auth Event Logging

**Addresses:** A09 Security Logging & Monitoring Failures

Structured log entries written to a dedicated `auth.log` channel. No sensitive data ever logged.

```php
// Log channel config: config/logging.php
'auth' => [
    'driver' => 'daily',
    'path'   => storage_path('logs/auth.log'),
    'level'  => 'debug',
    'days'   => 30,
]

// Log call pattern
Log::channel('auth')->warning('login.failed', [
    'ip_hash'   => hash('sha256', $request->ip()),  ← never raw IP
    'email'     => $request->email,                 ← email is not sensitive here
    'timestamp' => now()->toIso8601String(),
]);

// What IS logged:        hashed IP, email attempted, organizer/admin ID, timestamps
// What is NEVER logged:  passwords, plain tokens, cookie values, stack traces
```

**Log events:**

| Event | Level | Fields |
|---|---|---|
| Login failed | `warning` | ip_hash, email, timestamp |
| Login succeeded | `info` | ip_hash, user_id, guard, timestamp |
| Logout | `info` | user_id, guard, timestamp |
| Reset requested | `info` | ip_hash, email, timestamp |
| Reset completed | `info` | user_id, timestamp |
| Account banned | `info` | organizer_id, admin_id, timestamp |
| Account unbanned | `info` | organizer_id, admin_id, timestamp |

---

## Pattern 8 — Mass Assignment Protection

**Addresses:** A04 Insecure Design

Explicit `$fillable` on every auth model — never `$guarded = []`.

```php
// Organizer model
protected $fillable = [
    'name', 'email', 'password', 'organization_name',
    'phone', 'website', 'logo_path', 'bio',
    'status', 'banned_at', 'ban_reason', 'unbanned_at', 'unban_reason',
];

// Admin model
protected $fillable = ['name', 'email', 'password'];

// Hidden from serialization — never appear in API responses
protected $hidden = ['password', 'remember_token'];
```

---

## Pattern 9 — Password Reset Poisoning Prevention

**Addresses:** A04 Insecure Design

Reset URL is always constructed from `APP_URL` environment variable — never from the HTTP `Host` header.

```php
// Laravel Password broker generates reset URL using config('app.url')
// This is the default Laravel behavior — do not override with custom URL generation
// that reads from $request->getHost() or $request->header('Host')

// Correct reset URL example:
// https://mentopass.com/organizer/reset-password?token=xxx&email=yyy
// ↑ always from APP_URL, attacker cannot redirect to attacker-controlled domain
```
