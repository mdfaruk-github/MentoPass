import { NextResponse } from 'next/server'

const COOKIE_NAMES: Record<string, string> = {
  organizer: 'sanctum_token',
  admin:     'admin_token',
}

export async function POST(request: Request) {
  const { guard }: { guard: 'organizer' | 'admin' } = await request.json()
  const cookieName = COOKIE_NAMES[guard]

  if (!cookieName) {
    return NextResponse.json({ success: false }, { status: 400 })
  }

  const res = NextResponse.json({ success: true })
  res.cookies.delete(cookieName)
  return res
}
