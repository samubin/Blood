import 'server-only'
import { createHmac, timingSafeEqual, randomUUID } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

const duration = 60 * 60
const cookieName = 'roktodan-admin'

export function adminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key || key === 'YOUR_SERVICE_ROLE_KEY_HERE') return null
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } })
}

export function reply(body: object, status = 200) {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } })
}

export function validRequest(req: NextRequest) {
  const origin = req.headers.get('origin')
  return (
    (!origin || (URL.canParse(origin) && new URL(origin).host === req.headers.get('host'))) &&
    req.headers.get('sec-fetch-site') !== 'cross-site'
  )
}

function sign(text: string) {
  return createHmac('sha256', process.env.ADMIN_SECRET_PASSWORD!).update(text).digest('hex')
}

function equal(left: string, right: string) {
  const a = Buffer.from(left)
  const b = Buffer.from(right)
  return a.length === b.length && timingSafeEqual(a, b)
}

export function checkPassword(password: unknown) {
  const secret = process.env.ADMIN_SECRET_PASSWORD
  return (
    Boolean(secret) &&
    typeof password === 'string' &&
    password.length <= 512 &&
    equal(sign('password:' + password), sign('password:' + secret))
  )
}

export function sessionResponse(req: NextRequest, loggedIn: boolean) {
  const payload = Date.now() + duration * 1000 + '.' + randomUUID()
  const response = reply({ ok: true })
  response.cookies.set(cookieName, loggedIn ? payload + '.' + sign('session:' + payload) : '', {
    path: '/api/admin',
    httpOnly: true,
    sameSite: 'strict',
    secure: req.nextUrl.protocol === 'https:' || req.headers.get('x-forwarded-proto') === 'https',
    maxAge: loggedIn ? duration : 0,
  })
  return response
}

export function authorized(req: NextRequest) {
  if (!validRequest(req) || !process.env.ADMIN_SECRET_PASSWORD) return false
  const token = req.cookies.get(cookieName)?.value
  if (!token) return false
  const [expires, nonce, signature, ...extra] = token.split('.')
  return (
    !extra.length &&
    !!signature &&
    Number(expires) > Date.now() &&
    equal(sign('session:' + expires + '.' + nonce), signature)
  )
}

export function validId(value: unknown): value is string {
  return typeof value === 'string' && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(value)
}
