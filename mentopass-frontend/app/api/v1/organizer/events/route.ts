import { NextResponse } from 'next/server'

const BACKEND = process.env.BACKEND_URL ?? 'http://127.0.0.1:8000'

async function proxy(request: Request, method: string): Promise<NextResponse> {
  const headers: Record<string, string> = {
    Accept: request.headers.get('accept') ?? 'application/json',
  }

  const auth = request.headers.get('authorization')
  if (auth) headers['Authorization'] = auth

  let body: BodyInit | undefined

  if (method !== 'GET' && method !== 'HEAD') {
    const ct = request.headers.get('content-type') ?? ''
    if (ct.startsWith('multipart/form-data')) {
      // Parse as FormData and re-forward — Node.js fetch will set the correct
      // Content-Type boundary automatically. Manually forwarding the raw
      // ArrayBuffer + browser boundary string is unreliable in Node.js fetch.
      body = await request.formData()
    } else {
      headers['Content-Type'] = ct
      body = await request.arrayBuffer()
    }
  }

  const res  = await fetch(`${BACKEND}/api/v1/organizer/events`, { method, headers, body })
  const data = await res.json()
  return NextResponse.json(data, { status: res.status })
}

export async function GET(request: Request) {
  return proxy(request, 'GET')
}

export async function POST(request: Request) {
  return proxy(request, 'POST')
}
