import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // ─── Organizer dashboard: requires sanctum_token ──────────────────────────
  const isOrganizerDashboard = pathname.startsWith('/organizer/dashboard')
  const organizerToken       = request.cookies.get('sanctum_token')?.value

  if (isOrganizerDashboard && !organizerToken) {
    return NextResponse.redirect(new URL('/organizer/login', request.url))
  }

  // ─── Organizer auth pages: redirect if already logged in ──────────────────
  const isOrganizerAuthPage =
    pathname === '/organizer/login'   ||
    pathname === '/organizer/register'

  if (isOrganizerAuthPage && organizerToken) {
    return NextResponse.redirect(new URL('/organizer/dashboard', request.url))
  }

  // ─── Admin dashboard: requires admin_token ────────────────────────────────
  const isAdminDashboard = pathname.startsWith('/admin/dashboard')
  const adminToken       = request.cookies.get('admin_token')?.value

  if (isAdminDashboard && !adminToken) {
    return NextResponse.redirect(new URL('/admin/login', request.url))
  }

  // ─── Admin login page: redirect if already logged in ──────────────────────
  if (pathname === '/admin/login' && adminToken) {
    return NextResponse.redirect(new URL('/admin/dashboard', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/organizer/:path*', '/admin/:path*'],
}
