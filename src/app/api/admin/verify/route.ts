import { NextRequest } from 'next/server'
import { adminClient, authorized, checkPassword, reply, sessionResponse, validRequest } from '@/utils/admin'

// Limit repeated failures per instance without retaining passwords.
const failures = new Map<string, { count: number; until: number }>()

export function GET(req: NextRequest) {
  if (!process.env.ADMIN_SECRET_PASSWORD || !adminClient()) return reply({ signedIn: false }, 503)
  return reply({ signedIn: authorized(req) })
}

export async function POST(req: NextRequest) {
  if (!validRequest(req) || !req.headers.get('content-type')?.includes('application/json'))
    return reply({ error: 'Forbidden' }, 403)
  if (!process.env.ADMIN_SECRET_PASSWORD || !adminClient())
    return reply({ error: 'Admin not configured' }, 503)

  const now = Date.now()
  for (const [key, entry] of failures) if (entry.until <= now) failures.delete(key)
  const ip =
    req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'local'
  const record = failures.get(ip) ?? { count: 0, until: now + 60000 }
  if (record.count >= 6) return reply({ error: 'Please wait a minute' }, 429)
  const body = await req.json().catch(() => null)
  if (!checkPassword(body?.password)) {
    if (failures.size < 1000) failures.set(ip, { ...record, count: record.count + 1 })
    await new Promise(resolve => setTimeout(resolve, 450))
    return reply({ error: 'Unauthorized' }, 401)
  }
  failures.delete(ip)
  return sessionResponse(req, true)
}

export function DELETE(req: NextRequest) {
  if (!validRequest(req)) return reply({ error: 'Forbidden' }, 403)
  return sessionResponse(req, false)
}
