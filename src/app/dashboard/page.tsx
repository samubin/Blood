import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import DashboardForm from '@/components/DashboardForm'
import { Mail, ShieldAlert, HeartHandshake } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (error || !profile) {
    return (
      <div className="flex-1 flex items-center justify-center p-6 bg-zinc-50 dark:bg-zinc-950">
        <div className="w-full max-w-sm rounded-3xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 p-8 text-center space-y-4 shadow-xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 dark:bg-red-950/30 text-red-600">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h2 className="text-lg font-black text-zinc-900 dark:text-white">Profile Inaccessible</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            We could not load your donor record. Please refresh the page or sign in again.
          </p>
        </div>
      </div>
    )
  }

  const { data: historyData } = await supabase
    .from('donation_history')
    .select('*')
    .eq('user_id', user.id)
    .order('donation_date', { ascending: false })

  return (
    <div className="flex-1 bg-zinc-50/50 dark:bg-zinc-950/50 pb-12">
      {/* ── Dashboard Header Banner ── */}
      <div className="bg-gradient-to-r from-red-600 via-rose-600 to-red-700 text-white px-4 py-8 sm:py-10 shadow-lg relative overflow-hidden">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="mx-auto max-w-2xl">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-0.5 text-[11px] font-black uppercase tracking-wider text-red-100">
                <HeartHandshake className="h-3.5 w-3.5" />
                Donor Control Hub
              </div>
              <h1 className="text-2xl sm:text-3xl font-black leading-tight drop-shadow-sm">
                Welcome, {profile.full_name ? profile.full_name.split(' ')[0] : 'Hero'}!
              </h1>
              <p className="text-xs sm:text-sm text-red-100/90 flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 opacity-80" />
                {user.email}
              </p>
            </div>

            {/* Blood Badge in Hero */}
            <div className="flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-md shadow-inner border border-white/20">
              <div className="text-center">
                <div className="text-[9px] font-black text-red-100 uppercase tracking-wider">Group</div>
                <div className="text-2xl sm:text-3xl font-black text-white leading-tight">
                  {profile.blood_group || 'N/A'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Main Form Tabs Container ── */}
      <div className="mx-auto max-w-2xl px-4 -mt-4 relative z-10">
        <DashboardForm initialProfile={profile} initialHistory={historyData || []} />
      </div>
    </div>
  )
}
