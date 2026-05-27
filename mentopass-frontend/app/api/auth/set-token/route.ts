import { NextResponse } from 'next/server'

const COOKIE_NAMES: Record<string, string> = {
  organizer: 'sanctum_token',
  admin:     'admin_token',
}

export async function POST(request: Request) {
  const { token, guard }: { token: string; guard: 'organizer' | 'admin' } =
    await request.json()

  const cookieName = COOKIE_NAMES[guard]
  if (!cookieName || !token) {
    return NextResponse.json({ success: false }, { status: 400 })
  }

  const res = NextResponse.json({ success: true })
  res.cookies.set(cookieName, token, {
    httpOnly: true,
    secure:   process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge:   60 * 120, // 2 hours — matches sanctum.expiration
    path:     '/',
  })
  return res
}
