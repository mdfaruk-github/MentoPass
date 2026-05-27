# Unit 1 — Auth System — Business Logic Model

> Layer-by-layer flow for every auth operation.
> Controller → Service → Model — no logic lives outside this chain.

---

## Layer Responsibilities

| Layer | Responsibility |
|---|---|
| `FormRequest` | Input validation only — shape, type, required fields, min/max |
| `Controller` | Receive validated request → call Service → return Resource response |
| `Service` | All business logic — BR enforcement, DB operations, email dispatch |
| `Model` | Eloquent ORM — data access only, no business logic |
| `Resource` | Shape the API response — never return raw model attributes |

---

## Flow 1 — Organizer Register

```
POST /api/v1/organizer/register

1. RegisterRequest validates:
   - name: required, string, max 255
   - email: required, email, unique:organizers
   - password: required, min 8, confirmed
   - organization_name: required, string, max 255

2. OrganizerAuthController::register()
   └── OrganizerAuthService::register(array $data)
       ├── Hash password: Hash::make($data['password'])
       ├── Create organizer: Organizer::create([...])  ← status defaults to 'active'
       └── Return Organizer model

3. Controller returns OrganizerResource (201 Created)
   — no token issued, no auto-login
```

---

## Flow 2 — Organizer Login

```
POST /api/v1/organizer/login
Rate limit: throttle:5,1 (BR-008)

1. LoginRequest validates:
   - email: required, email
   - password: required, string

2. OrganizerAuthController::login()
   └── OrganizerAuthService::login(string $email, string $password)
       ├── Find organizer: Organizer::where('email', $email)->first()
       ├── If not found OR Hash::check() fails
       │   └── throw InvalidCredentialsException (BR-007)
       │       → 401 "Invalid credentials"
       ├── If organizer->status === 'banned'
       │   └── throw InvalidCredentialsException (BR-006)
       │       → 401 "Invalid credentials"  ← same message, no ban hint
       ├── Delete existing tokens: $organizer->tokens()->delete() (BR-009)
       ├── Issue new token: $organizer->createToken('organizer-auth', ['*'], now()->addHours(2))
       └── Return [organizer, plainTextToken]

3. Controller:
   ├── Builds cookie: cookie('sanctum_token', $token, 120, '/', null, isProduction(), true, false, 'Lax')
   └── Returns OrganizerResource with cookie attached (200 OK)
```

---

## Flow 3 — Organizer Logout

```
POST /api/v1/organizer/logout
Middleware: auth:sanctum

1. No request body needed — token read from cookie by Sanctum

2. OrganizerAuthController::logout()
   └── OrganizerAuthService::logout(Organizer $organizer)
       └── $organizer->currentAccessToken()->delete() (BR-011)

3. Controller:
   ├── Clears cookie: Cookie::forget('sanctum_token')
   └── Returns 200 { "data": null, "message": "Logged out successfully" }
```

---

## Flow 4 — Organizer Forgot Password

```
POST /api/v1/organizer/forgot-password
Rate limit: throttle:3,60 (BR-014)

1. ForgotPasswordRequest validates:
   - email: required, email

2. OrganizerAuthController::forgotPassword()
   └── OrganizerAuthService::sendResetLink(string $email)
       ├── Call Password::broker('organizers')->sendResetLink(['email' => $email])
       │   ├── Laravel looks up email in organizers table
       │   ├── If found: generates random token, bcrypt hashes it,
       │   │             stores in password_reset_tokens, sends email
       │   └── If not found: silently does nothing (BR-013)
       └── Always returns same status string regardless of outcome

3. Controller always returns 200 { "message": "If that email is registered, a reset link has been sent." }
   — identical response whether email exists or not (BR-013)
```

---

## Flow 5 — Organizer Reset Password

```
POST /api/v1/organizer/reset-password

1. ResetPasswordRequest validates:
   - token: required, string
   - email: required, email
   - password: required, min 8, confirmed

2. OrganizerAuthController::resetPassword()
   └── OrganizerAuthService::resetPassword(array $data)
       ├── Call Password::broker('organizers')->reset($data, function($organizer, $password) {
       │       $organizer->password = Hash::make($password)  (BR-002)
       │       $organizer->save()
       │       $organizer->tokens()->delete()  ← invalidate all active sessions
       │   })
       ├── Laravel checks: token exists, email matches, TTL not exceeded (BR-015, BR-016)
       ├── On success: token deleted from password_reset_tokens (BR-016)
       └── On failure (expired / invalid): throws exception → 422

3. Controller returns 200 { "message": "Password reset successfully. Please login." }
   — no auto-login (BR-019)
```

---

## Flow 6 — Organizer Update Profile

```
PUT /api/v1/organizer/profile
Middleware: auth:sanctum

1. UpdateProfileRequest validates:
   - name: sometimes, string, max 255
   - organization_name: sometimes, string, max 255
   - phone: sometimes, nullable, string, max 20
   - website: sometimes, nullable, url, max 255
   - bio: sometimes, nullable, string, max 1000
   - logo: sometimes, file, mimes:jpg,jpeg,png,webp, max 2048kb

2. OrganizerAuthController::updateProfile()
   └── OrganizerAuthService::updateProfile(Organizer $organizer, array $data, ?UploadedFile $logo)
       ├── If logo provided:
       │   ├── Delete old logo from R2 if exists
       │   └── Upload new logo → StorageService::upload($logo, 'organizers/logos/')
       │       returns relative path e.g. organizers/logos/uuid.webp
       ├── Update organizer fields (email excluded — BR-021)
       └── Return updated Organizer model

3. Controller returns OrganizerResource (200 OK)
```

---

## Flow 7 — Organizer Change Password

```
PUT /api/v1/organizer/change-password
Middleware: auth:sanctum

1. ChangePasswordRequest validates:
   - current_password: required, string
   - password: required, min 8, confirmed

2. OrganizerAuthController::changePassword()
   └── OrganizerAuthService::changePassword(Organizer $organizer, string $current, string $new)
       ├── Hash::check($current, $organizer->password)
       │   └── If false: throw InvalidCurrentPasswordException → 422 "Current password is incorrect"
       ├── $organizer->update(['password' => Hash::make($new)])
       └── Delete all other tokens (keep current session active): 
           $organizer->tokens()->where('id', '!=', $organizer->currentAccessToken()->id)->delete()

3. Controller returns 200 { "message": "Password changed successfully." }
```

---

## Flow 8 — Admin Login

```
POST /api/v1/admin/login
Rate limit: throttle:5,1 (BR-032)

1. LoginRequest validates:
   - email: required, email
   - password: required, string

2. AdminAuthController::login()
   └── AdminAuthService::login(string $email, string $password)
       ├── Find admin: Admin::where('email', $email)->first()
       ├── If not found OR Hash::check() fails
       │   └── throw InvalidCredentialsException → 401 "Invalid credentials"
       ├── Delete existing tokens: $admin->tokens()->delete()
       ├── Issue new token via admin guard: $admin->createToken('admin-auth', ['*'], now()->addHours(2))
       └── Return [admin, plainTextToken]

3. Controller:
   ├── Builds cookie: cookie('admin_token', $token, 120, '/', null, isProduction(), true, false, 'Lax')
   └── Returns AdminResource with cookie attached (200 OK)
```

---

## Flow 9 — Admin Logout

```
POST /api/v1/admin/logout
Middleware: auth:sanctum (admin guard)

1. AdminAuthController::logout()
   └── $admin->currentAccessToken()->delete() (BR-034)

2. Controller:
   ├── Clears cookie: Cookie::forget('admin_token')
   └── Returns 200 { "data": null, "message": "Logged out successfully" }
```

---

## Exception Map

| Exception | HTTP Status | Message |
|---|---|---|
| `InvalidCredentialsException` | 401 | "Invalid credentials" |
| `InvalidCurrentPasswordException` | 422 | "Current password is incorrect" |
| `ThrottleRequestsException` | 429 | "Too many requests. Please try again later." |
| `ValidationException` | 422 | Field-level validation errors |
| Token expired (Sanctum) | 401 | "Unauthenticated" |

---

## Auth Log Events (A09)

| Event | Log Level | Data Logged |
|---|---|---|
| Failed login (organizer or admin) | `warning` | hashed IP, email attempted, timestamp |
| Successful login (organizer or admin) | `info` | hashed IP, organizer/admin ID, timestamp |
| Password reset requested | `info` | hashed IP, email, timestamp |
| Password reset completed | `info` | organizer ID, timestamp |
| Account banned | `info` | organizer ID, admin ID, timestamp |
| Account unbanned | `info` | organizer ID, admin ID, timestamp |
