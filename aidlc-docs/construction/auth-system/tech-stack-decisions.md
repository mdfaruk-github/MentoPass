# Unit 1 — Auth System — Tech Stack Decisions

> Auth-specific technology choices, informed by NFR security requirements.
> All decisions build on top of shared-infrastructure.md.

---

## Auth-Specific Stack

| Layer | Choice | Rationale |
|---|---|---|
| Token Auth | Laravel Sanctum | Lightweight token auth — issues DB-backed tokens, `auth:sanctum` middleware validates on every request |
| Token Storage | `httpOnly` cookie (`sanctum_token`) | A02 — XSS-proof, browser JS cannot read it |
| Organizer Guard | `sanctum` (default) against `organizers` table | Separate from admin |
| Admin Guard | Custom `admin` guard against `admins` table | A01 — fully isolated from organizer — different table, different tokens |
| Password Hashing | `bcrypt` via Laravel `Hash::check()` | A07 + timing attack prevention — constant-time comparison |
| Password Reset | Laravel built-in `Password` facade | Native — single-use tokens, hashed in DB, TTL configurable |
| Reset Token TTL | 60 minutes (`PASSWORD_RESET_TIMEOUT=3600` in `.env`) | Confirmed in REQ-005 |
| Cookie Flags | `httpOnly`, `Secure` (prod), `SameSite=Lax` | A05 — standard secure cookie config |
| Rate Limiting | Laravel `throttle` middleware | A07 — 5/min on login, 3/hour on forgot-password |
| Auth Logging | Laravel `Log` facade to `storage/logs/auth.log` | A09 — failed logins, successful logins, reset requests |

---

## No Additional Packages Required

All auth requirements are covered by:
- Laravel 13 core
- Laravel Sanctum (already in shared stack)
- Laravel built-in Password facade
- Laravel built-in Rate Limiting

---

## Auth Guards Configuration

```php
// config/auth.php — guard setup
'guards' => [
    'sanctum' => [
        'driver'   => 'sanctum',
        'provider' => 'organizers',
    ],
    'admin' => [
        'driver'   => 'sanctum',
        'provider' => 'admins',
    ],
],

'providers' => [
    'organizers' => [
        'driver' => 'eloquent',
        'model'  => App\Models\Organizer::class,
    ],
    'admins' => [
        'driver' => 'eloquent',
        'model'  => App\Models\Admin::class,
    ],
],
```

---

## Cookie Configuration

```php
// Sanctum token issued as httpOnly cookie
// config/sanctum.php
'expiration' => 120, // 2 hours in minutes

// Cookie flags applied in AuthController on login response
cookie(
    name:     'sanctum_token',
    value:    $token,
    minutes:  120,
    path:     '/',
    domain:   null,
    secure:   app()->isProduction(),
    httpOnly: true,
    sameSite: 'Lax',
)
```

---

## Rate Limiting Configuration

```php
// routes/api.php
Route::middleware('throttle:5,1')->post('/organizer/login', ...);   // 5/min
Route::middleware('throttle:5,1')->post('/admin/login', ...);        // 5/min
Route::middleware('throttle:3,60')->post('/organizer/forgot-password', ...); // 3/hour
```
