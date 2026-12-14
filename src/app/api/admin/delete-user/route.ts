import { NextRequest } from 'next/server'
import { adminClient, authorized, reply, validId } from '@/utils/admin'

export async function POST(req: NextRequest) {
  if (!authorized(req)) return reply({ error: 'Unauthorized' }, 401)
  const body = await req.json().catch(() => null)
  if (!validId(body?.userId)) return reply({ error: 'Invalid user ID' }, 400)
  const client = adminClient()
  if (!client) return reply({ error: 'Admin not configured' }, 503)
  // The foreign keys cascade from auth.users to profiles and donation_history.
  const { error } = await client.auth.admin.deleteUser(body.userId)
  if (error) return reply({ error: 'Could not remove the account' }, 502)
  return reply({ success: true })
}
