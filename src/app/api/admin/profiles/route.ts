import { NextRequest } from 'next/server'
import { adminClient, authorized, reply } from '@/utils/admin'

export async function POST(req: NextRequest) {
  if (!authorized(req)) return reply({ error: 'Unauthorized' }, 401)
  const client = adminClient()
  if (!client) return reply({ error: 'Admin not configured' }, 503)
  const params = await req.json().catch(() => null)
  if (
    typeof params?.search !== 'string' ||
    !Number.isInteger(params.page) ||
    params.page < 1 ||
    params.page > 10000
  )
    return reply({ error: 'Invalid filters' }, 400)
  const { data, error } = await client.rpc('admin_directory', {
    search_text: params.search.slice(0, 100),
    page_number: params.page,
  })
  if (error) return reply({ error: 'Directory unavailable' }, 502)
  return reply({ profiles: data ?? [], total: data?.[0]?.match_count ?? 0 })
}
