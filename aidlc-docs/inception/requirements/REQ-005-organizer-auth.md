# REQ-005 — Organizer Auth & Profile

## Status
Priority: High | MVP-1 | Owner: Faruk | Status: Draft

---

## Overview

Organizer Auth covers the full authentication lifecycle for Event Organizers — signup, admin approval, login, and profile management. Organizers self-register on the platform, but their account must be approved by the Platform Admin before they can create or submit events. JWT stored in an httpOnly cookie protects all organizer panel routes.

---

## User Journey

### Journey 1 — New Organizer Signup
1. Organizer visits `mentopass.com/organizer/signup`
2. Fills in signup form — org name, contact person name, email, password, phone, logo upload
3. Submits form
4. Account is created with status `pending`
5. Organizer sees a confirmation message — "Your account is under review. We will notify you once approved."
6. Platform Admin receives notification of new organizer signup (admin panel)
7. Admin approves the organizer account
8. Organizer receives an approval email — "Your organizer account has been approved"
9. Organizer can now log in

### Journey 2 — Organizer Login
1. Organizer visits `mentopass.com/organizer/login`
2. Enters email and password
3. Submits form
4. Platform validates credentials and account status
5. JWT issued — stored in httpOnly cookie
6. Organizer redirected to `/organizer/dashboard`

### Journey 3 — Rejected Signup
1. Admin rejects the organizer signup with a reason
2. Organizer receives a rejection email with the reason
3. Organizer cannot log in — account status remains `rejected`

### Journey 4 — Suspended Account Login Attempt
1. Organizer with `suspended` status attempts to log in
2. Login fails with message — "Your account has been suspended. Contact support."

### Journey 5 — Profile Edit
1. Logged-in organizer navigates to profile settings in organizer panel
2. Updates org name, contact person name, phone, or logo
3. Saves changes — profile updated immediately
4. Email and password are updated separately (change password flow)

### Journey 6 — Forgot Password
1. Organizer clicks "Forgot Password?" on the login page
2. Enters registered email address and submits
3. Platform sends a password reset email with a secure reset link
4. Organizer clicks the link — lands on reset password page
5. Enters new password and confirms it
6. Password updated — organizer redirected to login with success message
7. Reset link is invalidated after use or expiry

### Journey 7 — Logout
1. Organizer clicks logout
2. JWT cookie is cleared
3. Organizer redirected to `/organizer/login`

---

## Functional Requirements

### Signup
- FR-001: Display signup form with fields: Organisation Name, Contact Person Name, Email, Password, Confirm Password, Phone Number, Logo (image upload)
- FR-002: Logo upload accepts JPG, PNG, WebP — max 2MB
- FR-003: All fields are required except logo (logo is optional at signup, can be added later)
- FR-004: Inline validation on all fields before submit
- FR-005: On successful submission — show pending approval message, do not auto-login
- FR-006: Duplicate email check — show inline error if email already registered

### Login
- FR-007: Display login form with Email and Password fields
- FR-008: On success — issue JWT, store in httpOnly cookie, redirect to `/organizer/dashboard`
- FR-009: On failure — show inline error "Invalid email or password"
- FR-010: On suspended account — show inline error "Your account has been suspended. Contact support."
- FR-011: On pending account — show inline error "Your account is pending approval."
- FR-012: On rejected account — show inline error "Your account was not approved. Contact support."

### Route Protection
- FR-013: All `/organizer/*` routes (except login and signup) redirect to `/organizer/login` if no valid JWT cookie exists
- FR-014: Visiting `/organizer/login` while already authenticated redirects to `/organizer/dashboard`

### Profile Management
- FR-015: Organizer can update: Organisation Name, Contact Person Name, Phone Number, Logo
- FR-016: Logo update — same validation as signup (JPG, PNG, WebP, max 2MB)
- FR-017: Change password — requires current password, new password, confirm new password
- FR-018: Email cannot be changed after signup

### Forgot Password
- FR-019: Display "Forgot Password?" link on the login page
- FR-020: Forgot password form accepts email address — shows success message regardless of whether email exists (prevents account enumeration)
- FR-021: If email matches a registered organizer — send a password reset email with a secure time-limited reset link
- FR-022: Reset link lands on a dedicated reset password page — accepts new password and confirm password
- FR-023: On successful reset — redirect to login page with success message "Password updated. Please log in."
- FR-024: Used or expired reset link shows an error — "This reset link is invalid or has expired. Please request a new one."

### Logout
- FR-025: Logout clears the JWT httpOnly cookie and redirects to `/organizer/login`

---

## Business Rules

- BR-001: New organizer accounts are created with status `pending` — they cannot log in until status is `approved`
- BR-002: Only the Platform Admin can change organizer status — Approved / Rejected / Suspended / Banned
- BR-003: JWT TTL is 2 hours — expired token redirects organizer to login
- BR-004: JWT is stored in httpOnly cookie only — never in localStorage
- BR-005: Password must be minimum 8 characters — at least one uppercase, one number
- BR-006: Logo is stored on file storage (S3 or local) — only the file path is stored in the database
- BR-007: A suspended organizer's existing approved events remain live — only new logins are blocked
- BR-008: A banned organizer's events are deactivated — all event pages return 404
- BR-009: Email must be unique across all organizer accounts
- BR-010: Password reset link expires after 60 minutes — single use only
- BR-011: Forgot password response is always "If this email is registered, a reset link has been sent" — never reveal whether an email exists

---

## Acceptance Criteria

- [ ] Signup form validates all fields correctly with inline errors
- [ ] Duplicate email shows inline error before submit
- [ ] Successful signup shows pending approval message — organizer is not logged in
- [ ] Logo upload rejects files over 2MB or wrong format
- [ ] Login succeeds for approved organizer — JWT cookie set, redirect to dashboard
- [ ] Login fails with correct message for pending / rejected / suspended accounts
- [ ] All organizer panel routes redirect to login when no valid JWT exists
- [ ] Visiting login page while authenticated redirects to dashboard
- [ ] Profile updates save correctly
- [ ] Password change requires correct current password
- [ ] Email field is not editable in profile
- [ ] "Forgot Password?" link is visible on login page
- [ ] Forgot password form always shows success message regardless of email existence
- [ ] Reset email is sent to registered email with a valid link
- [ ] Reset link expires after 60 minutes and is single-use
- [ ] Expired or used reset link shows correct error message
- [ ] Successful password reset redirects to login with success message
- [ ] Logout clears JWT cookie and redirects to login page

---

## Out of Scope — MVP-1

- Social login (Google, Facebook)
- Two-factor authentication (2FA)
- Organizer email verification before signup submission
- Multiple team members per organizer account
