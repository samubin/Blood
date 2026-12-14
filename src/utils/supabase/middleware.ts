import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { supabaseKey, supabaseURL } from './config'

export async function updateSession(request: NextRequest) {
  if (!supabaseURL || !supabaseKey) return NextResponse.next()
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(supabaseURL, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        supabaseResponse = NextResponse.next({
          request,
        })
        cookiesToSet.forEach(({ name, value, options }) => supabaseResponse.cookies.set(name, value, options))
      },
    },
  })

  // This refreshing is required for Server Components to read the current user session.
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Keep session cookies written during token refresh when a redirect is necessary.
  function redirectTo(path: string) {
    const response = NextResponse.redirect(new URL(path, request.url))
    for (const cookie of supabaseResponse.cookies.getAll()) response.cookies.set(cookie)
    return response
  }

  // Protected Routes: Only logged-in donors can access /dashboard
  if (request.nextUrl.pathname.startsWith('/dashboard') && !user) {
    return redirectTo('/login')
  }

  // Redirect authenticated donors away from login/register to dashboard
  if (
    (request.nextUrl.pathname.startsWith('/login') || request.nextUrl.pathname.startsWith('/register')) &&
    user
  ) {
    return redirectTo('/dashboard')
  }

  return supabaseResponse
}
