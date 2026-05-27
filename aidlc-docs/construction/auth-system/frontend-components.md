# Unit 1 — Auth System — Frontend Components

> All Next.js pages, components, middleware, and route handlers for the auth unit.

---

## Pages

### `/organizer/login` — `app/organizer/login/page.tsx`

| Item | Detail |
|---|---|
| Type | Client Component (`"use client"`) |
| Form library | React Hook Form + Zod |
| API call | `POST /api/v1/organizer/login` via public Axios instance |
| On success | Call `/api/auth/set-token` → redirect to `/organizer/dashboard` |
| On 401 | Show inline error: "Invalid credentials" |
| On 429 | Show inline error: "Too many attempts. Please try again later." |
| Links | "Forgot password?" → `/organizer/forgot-password` · "Create account" → `/organizer/register` |

**Zod schema (Zod v4):**
```ts
const loginSchema = z.object({
  email:    z.email({ error: "Enter a valid email" }).trim().toLowerCase(),
  password: z.string().min(1, "Password is required"),
})
```

**Fields:** Email, Password (with show/hide toggle)

---

### `/organizer/register` — `app/organizer/register/page.tsx`

| Item | Detail |
|---|---|
| Type | Client Component |
| Form library | React Hook Form + Zod |
| API call | `POST /api/v1/organizer/register` via public Axios instance |
| On success | Redirect to `/organizer/login` with success message |
| On 422 | Show field-level inline errors from API response |
| Links | "Already have an account?" → `/organizer/login` |

**Zod schema (Zod v4):**
```ts
const registerSchema = z.object({
  name:              z.string().min(1, "Name is required").max(255),
  email:             z.email({ error: "Enter a valid email" }).trim().toLowerCase(),
  organization_name: z.string().min(1, "Organization name is required").max(255),
  password:          z.string().min(8, "Password must be at least 8 characters"),
  password_confirmation: z.string(),
}).refine(d => d.password === d.password_confirmation, {
  error: "Passwords do not match",
  path:  ["password_confirmation"],
})
```

**Fields:** Full Name, Email, Organization Name, Password, Confirm Password

---

### `/organizer/forgot-password` — `app/organizer/forgot-password/page.tsx`

| Item | Detail |
|---|---|
| Type | Client Component |
| Form library | React Hook Form + Zod |
| API call | `POST /api/v1/organizer/forgot-password` via public Axios instance |
| On success | Show message: "If that email is registered, a reset link has been sent." |
| On 429 | Show inline error: "Too many attempts. Please try again later." |
| Links | "Back to login" → `/organizer/login` |

**Zod schema (Zod v4):**
```ts
const forgotSchema = z.object({
  email: z.email({ error: "Enter a valid email" }).trim().toLowerCase(),
})
```

**Fields:** Email

---

### `/organizer/reset-password` — `app/organizer/reset-password/page.tsx`

| Item | Detail |
|---|---|
| Type | Client Component |
| Token source | URL query params: `?token=xxx&email=yyy` — populated by reset email link |
| Form library | React Hook Form + Zod |
| API call | `POST /api/v1/organizer/reset-password` via public Axios instance |
| On success | Redirect to `/organizer/login` with success message: "Password reset. Please login." |
| On 422 | Show inline error: "Reset link is invalid or has expired." |
| Links | "Back to login" → `/organizer/login` |

**Zod schema (Zod v4):**
```ts
const resetSchema = z.object({
  password:              z.string().min(8, "Password must be at least 8 characters"),
  password_confirmation: z.string(),
}).refine(d => d.password === d.password_confirmation, {
  error: "Passwords do not match",
  path:  ["password_confirmation"],
})
```

**Fields:** New Password, Confirm Password
**Hidden fields:** `token` and `email` read from URL query params and sent in request body

---

### `/admin/login` — `app/admin/login/page.tsx`

| Item | Detail |
|---|---|
| Type | Client Component |
| Form library | React Hook Form + Zod |
| API call | `POST /api/v1/admin/login` via public Axios instance |
| On success | POST `/api/auth/set-token` with body `{ token, guard: 'admin' }` → redirect to `/admin/dashboard` |
| On 401 | Show inline error: "Invalid credentials" |
| On 429 | Show inline error: "Too many attempts. Please try again later." |
| No links | No register, no forgot password — admin accounts are seeded only |

**Zod schema (Zod v4):**
```ts
const adminLoginSchema = z.object({
  email:    z.email({ error: "Enter a valid email" }).trim().toLowerCase(),
  password: z.string().min(1, "Password is required"),
})
```

**Fields:** Email, Password (with show/hide toggle)

---

## Shared Auth Components

### `AuthFormWrapper` — `components/ui/AuthFormWrapper.tsx`

Centered card layout used by all auth pages. Accepts `title`, `subtitle`, and `children`.

```ts
interface AuthFormWrapperProps {
  title:     string
  subtitle?: string
  children:  React.ReactNode
}
```

---

### `PasswordInput` — `components/ui/PasswordInput.tsx`

Text input with an eye icon toggle to show/hide password. Wraps the primitive `Input` component.

```ts
interface PasswordInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label:        string
  error?:       string
  registration: UseFormRegisterReturn
}
```

---

## Next.js Route Handlers

### `app/api/auth/set-token/route.ts`

Stores token as `httpOnly` cookie. Called by login pages after successful API response.

```ts
// Body: { token: string, guard: 'organizer' | 'admin' }
// Cookie name: 'sanctum_token' for organizer, 'admin_token' for admin
// Flags: httpOnly, Secure (prod), SameSite=Lax, maxAge=7200
```

### `app/api/auth/get-token/route.ts`

Reads token from cookie. Called by Axios interceptors before every protected API request.

```ts
// Query: ?guard=organizer | ?guard=admin
// Returns: { token: string | null }
```

### `app/api/auth/clear-token/route.ts`

Deletes cookie. Called on logout and on 401 responses from API.

```ts
// Body: { guard: 'organizer' | 'admin' }
// Deletes: 'sanctum_token' or 'admin_token' cookie
```

---

## `proxy.ts`

> **Next.js 16:** `middleware.ts` is deprecated and renamed to `proxy.ts`. The exported function must be named `proxy` (not `middleware`). The `config.matcher` export is unchanged.

Runs on every request to `/organizer/*` and `/admin/*` routes.

```ts
// Protection rules:
// /organizer/dashboard/* → requires 'sanctum_token' cookie → else redirect /organizer/login
// /admin/dashboard/*     → requires 'admin_token' cookie   → else redirect /admin/login

// Already-authenticated redirect:
// /organizer/login | /organizer/register → if 'sanctum_token' exists → redirect /organizer/dashboard
// /admin/login                           → if 'admin_token' exists   → redirect /admin/dashboard

export function proxy(request: NextRequest) { ... }

export const config = {
  matcher: ['/organizer/:path*', '/admin/:path*'],
}
```

---

## Axios Instances

### `lib/organizer-api.ts`
- `baseURL`: `NEXT_PUBLIC_API_URL`
- Request interceptor: reads `sanctum_token` via `GET /api/auth/get-token?guard=organizer` → attaches `Authorization: Bearer {token}`
- Response interceptor: on 401 → call `POST /api/auth/clear-token` → redirect to `/organizer/login`

### `lib/admin-api.ts`
- `baseURL`: `NEXT_PUBLIC_API_URL`
- Request interceptor: reads `admin_token` via `GET /api/auth/get-token?guard=admin` → attaches `Authorization: Bearer {token}`
- Response interceptor: on 401 → call `POST /api/auth/clear-token` → redirect to `/admin/login`

### `lib/api.ts`
- `baseURL`: `NEXT_PUBLIC_API_URL`
- No auth headers — used for public pages and auth form submissions only

---

## API Error Mapping Pattern

When the backend returns a `422` validation error, the response body is:
```json
{ "data": null, "message": "Validation failed.", "error": { "email": ["The email has already been taken."] } }
```

Every auth form must map these field-level errors into React Hook Form using `setError()`.
Use this helper in every form's catch block:

```ts
import { UseFormSetError, FieldValues, Path } from 'react-hook-form'
import axios from 'axios'

export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>
): string | null {
  if (!axios.isAxiosError(error)) return 'Something went wrong. Please try again.'

  const status = error.response?.status
  const data   = error.response?.data

  // Map field-level validation errors (422) into React Hook Form
  if (status === 422 && data?.error && typeof data.error === 'object') {
    Object.entries(data.error as Record<string, string[]>).forEach(([field, messages]) => {
      setError(field as Path<T>, { message: messages[0] })
    })
    return null // errors shown inline — no toast needed
  }

  // Auth failure (401), rate limit (429), or server error (500)
  return data?.message ?? 'Something went wrong. Please try again.'
}
```

**Usage in a form's submit handler:**
```ts
const onSubmit = async (data: RegisterFormValues) => {
  try {
    await api.post('/v1/organizer/register', data)
    router.push('/organizer/login?registered=1')
  } catch (error) {
    const message = applyServerErrors(error, setError)
    if (message) setFormError(message) // show as a top-level form error
  }
}
```

This function lives in `lib/form-errors.ts` and is used by every form in the app.
