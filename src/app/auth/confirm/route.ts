import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { configured } from '@/utils/supabase/config'

// Accept one-time email template links in addition to the SDK's same-browser PKCE flow.
export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get('token_hash')
  const type = request.nextUrl.searchParams.get('type')
  const recovery = type === 'recovery'
  let success = false
  if (configured && token && token.length <= 512 && (recovery || type === 'signup' || type === 'email')) {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.verifyOtp({ token_hash: token, type })
    success = !error && !!data.session
  }
  const destination = success
    ? recovery
      ? '/reset-password'
      : '/dashboard'
    : recovery
      ? '/forgot-password?expired=1'
      : '/login?expired=1'
  // Stay on the same host that received the auth cookie, including loopback previews.
  const response = new NextResponse(null, { status: 303, headers: { Location: destination } })
  response.headers.set('Cache-Control', 'private, no-store')
  response.headers.set('Referrer-Policy', 'no-referrer')
  return response
}
