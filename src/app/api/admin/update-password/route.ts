import { NextRequest } from 'next/server'
import { adminClient, authorized, reply, validId } from '@/utils/admin'

export async function POST(req: NextRequest) {
  if (!authorized(req)) return reply({ error: 'Unauthorized' }, 401)
  const body = await req.json().catch(() => null)
  if (
    !validId(body?.userId) ||
    typeof body.newPassword !== 'string' ||
    body.newPassword.length < 6 ||
    body.newPassword.length > 128
  ) {
    return reply({ error: 'Invalid account or password' }, 400)
  }
  const client = adminClient()
  if (!client) return reply({ error: 'Admin not configured' }, 503)
  const { error } = await client.auth.admin.updateUserById(body.userId, { password: body.newPassword })
  if (error) return reply({ error: 'Could not change the password' }, error.status === 422 ? 422 : 502)
  return reply({ success: true })
}
