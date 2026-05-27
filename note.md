# MentoPass — Dev Notes & Lessons Learned

---

## Email on Registration

**Files created:**
- `app/Mail/RegistrationReceived.php` — Mailable class
- `resources/views/emails/registration-received.blade.php` — HTML email template

**How it works:**
- After a registration is saved, `Mail::to($email)->send(new RegistrationReceived($registration, $event))` fires
- All events (free and manual) → same message: "Your registration is under review. You will receive a confirmation email after review."
- All registrations always start with `status = 'pending'` — organizer approval flow applies to every event type.

**Dev note:** `MAIL_MAILER=log` in `.env` means emails are NOT sent — they're written to `storage/logs/laravel.log`. Set to `smtp` or `resend` for real sending.

---

## Running the Backend Server on Windows

### Problem
`php artisan serve --host=127.0.0.1 --port=8001` fails with:
```
Failed to listen on 127.0.0.1:8001 (reason: ?)
```
Even after `netsh winsock reset` and confirming the port is free.

### Root Cause
`php artisan serve` does NOT start the server itself. It uses Symfony's `Process`
component to **spawn a second child PHP process** via `proc_open()`, which then runs
the built-in server. On Windows (especially WinGet-installed PHP), this child process
fails to bind the socket — and PHP gives no useful reason, hence `(reason: ?)`.

### What Works
Run PHP's built-in server **directly** — no child process, no `proc_open()`:
```bash
# From mentopass-backend/ directory
php -S 127.0.0.1:8000 -t public server.php
```

The `server.php` router is required. Without it, Laravel routes won't work (PHP
serves files statically and non-file requests 404).

### Correct Start Command
```powershell
# PowerShell — from d:\AI-DLC\MentoPass\mentopass-backend\
$php83 = "C:\Users\USER\AppData\Local\Microsoft\WinGet\Packages\PHP.PHP.8.3_Microsoft.Winget.Source_8wekyb3d8bbwe\php.exe"
& $php83 -S 127.0.0.1:8000 -t public server.php
```

This is already saved in `start-backend.ps1`. **Always use this, never `artisan serve`.**

### Rule
On this Windows machine: `php artisan serve` = broken. `php -S ... -t public server.php` = works.

---
