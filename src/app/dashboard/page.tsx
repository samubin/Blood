import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { configured } from '@/utils/supabase/config'
import DashboardForm, { DashboardError } from '@/components/DashboardForm'

export const metadata = { title: 'My dashboard', robots: { index: false } }

export default async function DashboardPage() {
  if (!configured) redirect('/login')
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [profile, history] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase
      .from('donation_history')
      .select('id,donation_date,note')
      .eq('user_id', user.id)
      .order('donation_date', { ascending: false }),
  ])

  if (!profile.data || profile.error || history.error) return <DashboardError />
  return (
    <DashboardForm
      key={user.id}
      email={user.email}
      initialProfile={profile.data}
      initialHistory={history.data}
    />
  )
}
