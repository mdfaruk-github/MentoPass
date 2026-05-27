# Unit 1 — Auth System — Infrastructure Design

> All API endpoints for the auth unit.
> Route definitions, middleware, request/response shapes, and error codes.

---

## Base URL

| Environment | Base URL |
|---|---|
| Local dev | `http://localhost:8000/api/v1` |
| Production | `https://mentopass.mentogrid.com/api/v1` |

---

## Organizer Endpoints — Public (no auth)

---

### `POST /organizer/register`

**Middleware:** `throttle:10,1`

**Request body:**
```json
{
  "name":                  "Faruk Ahmed",
  "email":                 "faruk@example.com",
  "organization_name":     "TechBD Events",
  "password":              "secret123",
  "password_confirmation": "secret123"
}
```

**Success — 201 Created:**
```json
{
  "data": {
    "id":                1,
    "name":              "Faruk Ahmed",
    "email":             "faruk@example.com",
    "organization_name": "TechBD Events"
  },
  "message": "Registration successful. Please login.",
  "error": null
}
```

**Errors:**
| Status | Condition |
|---|---|
| 422 | Validation failed (duplicate email, weak password, missing fields) |

---

### `POST /organizer/login`

**Middleware:** `throttle:5,1`

**Request body:**
```json
{
  "email":    "faruk@example.com",
  "password": "secret123"
}
```

**Success — 200 OK** (+ `sanctum_token` httpOnly cookie set):
```json
{
  "data": {
    "id":                1,
    "name":              "Faruk Ahmed",
    "email":             "faruk@example.com",
    "organization_name": "TechBD Events",
    "logo_url":          "https://pub-xxx.r2.dev/organizers/logos/uuid.webp",
    "status":            "active"
  },
  "message": "Login successful.",
  "error": null
}
```

**Errors:**
| Status | Condition |
|---|---|
| 401 | Invalid credentials (wrong password, email not found, or banned) — same message always |
| 429 | Rate limit exceeded |

---

### `POST /organizer/forgot-password`

**Middleware:** `throttle:3,60`

**Request body:**
```json
{
  "email": "faruk@example.com"
}
```

**Success — 200 OK** (always, regardless of whether email exists):
```json
{
  "data": null,
  "message": "If that email is registered, a reset link has been sent.",
  "error": null
}
```

**Errors:**
| Status | Condition |
|---|---|
| 422 | Invalid email format |
| 429 | Rate limit exceeded |

---

### `POST /organizer/reset-password`

**Middleware:** `throttle:10,1`

**Request body:**
```json
{
  "token":                 "abc123...",
  "email":                 "faruk@example.com",
  "password":              "newsecret123",
  "password_confirmation": "newsecret123"
}
```

**Success — 200 OK:**
```json
{
  "data": null,
  "message": "Password reset successfully. Please login.",
  "error": null
}
```

**Errors:**
| Status | Condition |
|---|---|
| 422 | Token invalid, expired, or email mismatch |
| 422 | Validation failed (weak password, mismatch) |

---

## Organizer Endpoints — Protected (`auth:organizer`)

---

### `POST /organizer/logout`

**Middleware:** `auth:organizer`

**Request body:** none

**Success — 200 OK** (+ `sanctum_token` cookie cleared):
```json
{
  "data": null,
  "message": "Logged out successfully.",
  "error": null
}
```

**Errors:**
| Status | Condition |
|---|---|
| 401 | Token missing, invalid, or expired |

---

### `GET /organizer/me`

**Middleware:** `auth:organizer`

**Success — 200 OK:**
```json
{
  "data": {
    "id":                1,
    "name":              "Faruk Ahmed",
    "email":             "faruk@example.com",
    "organization_name": "TechBD Events",
    "phone":             "+8801711000000",
    "website":           "https://techbd.com",
    "logo_url":          "https://pub-xxx.r2.dev/organizers/logos/uuid.webp",
    "bio":               "Dhaka-based tech event organizer.",
    "status":            "active"
  },
  "message": "Success.",
  "error": null
}
```

---

### `PUT /organizer/profile`

**Middleware:** `auth:organizer`
**Content-Type:** `multipart/form-data` (when uploading logo), `application/json` (text-only update)

**Request body (all fields optional):**
```json
{
  "name":              "Faruk Ahmed",
  "organization_name": "TechBD Events",
  "phone":             "+8801711000000",
  "website":           "https://techbd.com",
  "bio":               "Dhaka-based tech event organizer.",
  "logo":              "<file — JPG/PNG/WebP, max 2MB>"
}
```

**Success — 200 OK:**
```json
{
  "data": { /* same shape as GET /organizer/me */ },
  "message": "Profile updated successfully.",
  "error": null
}
```

**Errors:**
| Status | Condition |
|---|---|
| 401 | Unauthenticated |
| 422 | Validation failed (invalid URL, invalid file type, file too large) |

---

### `PUT /organizer/change-password`

**Middleware:** `auth:organizer`

**Request body:**
```json
{
  "current_password":      "oldsecret123",
  "password":              "newsecret123",
  "password_confirmation": "newsecret123"
}
```

**Success — 200 OK:**
```json
{
  "data": null,
  "message": "Password changed successfully.",
  "error": null
}
```

**Errors:**
| Status | Condition |
|---|---|
| 401 | Unauthenticated |
| 422 | Current password incorrect |
| 422 | New password too weak or confirmation mismatch |

---

## Admin Endpoints — Public (no auth)

---

### `POST /admin/login`

**Middleware:** `throttle:5,1`

**Request body:**
```json
{
  "email":    "admin@mentopass.com",
  "password": "secret123"
}
```

**Success — 200 OK** (+ `admin_token` httpOnly cookie set):
```json
{
  "data": {
    "id":    1,
    "name":  "Platform Admin",
    "email": "admin@mentopass.com"
  },
  "message": "Login successful.",
  "error": null
}
```

**Errors:**
| Status | Condition |
|---|---|
| 401 | Invalid credentials |
| 429 | Rate limit exceeded |

---

## Admin Endpoints — Protected (`auth:admin`)

---

### `POST /admin/logout`

**Middleware:** `auth:admin`

**Request body:** none

**Success — 200 OK** (+ `admin_token` cookie cleared):
```json
{
  "data": null,
  "message": "Logged out successfully.",
  "error": null
}
```

---

### `GET /admin/me`

**Middleware:** `auth:admin`

**Success — 200 OK:**
```json
{
  "data": {
    "id":    1,
    "name":  "Platform Admin",
    "email": "admin@mentopass.com"
  },
  "message": "Success.",
  "error": null
}
```

---

## Route Registration Summary

```php
// routes/api.php

Route::prefix('v1')->group(function () {

    // Organizer auth — public
    Route::prefix('organizer')->group(function () {
        Route::post('register',        [OrganizerAuthController::class, 'register'])->middleware('throttle:10,1');
        Route::post('login',           [OrganizerAuthController::class, 'login'])->middleware('throttle:5,1');
        Route::post('forgot-password', [OrganizerAuthController::class, 'forgotPassword'])->middleware('throttle:3,60');
        Route::post('reset-password',  [OrganizerAuthController::class, 'resetPassword'])->middleware('throttle:10,1');
    });

    // Organizer auth — protected (auth:organizer ensures only Organizer tokens are accepted)
    Route::prefix('organizer')->middleware('auth:organizer')->group(function () {
        Route::post('logout',          [OrganizerAuthController::class, 'logout']);
        Route::get('me',               [OrganizerAuthController::class, 'me']);
        Route::put('profile',          [OrganizerAuthController::class, 'updateProfile']);
        Route::put('change-password',  [OrganizerAuthController::class, 'changePassword']);
    });

    // Admin auth — public
    Route::prefix('admin')->group(function () {
        Route::post('login',           [AdminAuthController::class, 'login'])->middleware('throttle:5,1');
    });

    // Admin auth — protected
    Route::prefix('admin')->middleware('auth:admin')->group(function () {
        Route::post('logout',          [AdminAuthController::class, 'logout']);
        Route::get('me',               [AdminAuthController::class, 'me']);
    });

});
```

---

## Email — Password Reset

| Item | Detail |
|---|---|
| Provider | Resend via `resend/resend-laravel` driver |
| From | `noreply@mentopass.mentogrid.com` |
| Subject | "Reset your MentoPass password" |
| Template | Custom `OrganizerResetPasswordNotification` — overrides `sendPasswordResetNotification()` on the `Organizer` model |
| Reset link format | `{FRONTEND_URL}/organizer/reset-password?token={token}&email={email}` |
| TTL | 60 minutes (`PASSWORD_RESET_TIMEOUT=3600` in `.env`) |

**Important:** Laravel's default Password broker builds the reset URL using `config('app.url')`, which points to the API server (port 8000). A custom notification class is required on the `Organizer` model so the reset link uses `config('app.frontend_url')` (the Next.js URL) instead. Add `APP_FRONTEND_URL` to `.env` and reference it in the notification.
