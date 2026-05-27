import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'

const COOKIE_NAMES: Record<string, string> = {
  organizer: 'sanctum_token',
  admin:     'admin_token',
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const guard = searchParams.get('guard') ?? 'organizer'
  const cookieName = COOKIE_NAMES[guard]

  if (!cookieName) {
    return NextResponse.json({ token: null }, { status: 400 })
  }

  const cookieStore = await cookies()
  const token = cookieStore.get(cookieName)?.value ?? null
  return NextResponse.json({ token })
}
