import SearchForm from '@/components/SearchForm'
import DonorCard from '@/components/DonorCard'
import { createClient } from '@/utils/supabase/server'
import { getCooldownStatus } from '@/utils/donationUtils'
import { bloodGroups } from '@/utils/bangladeshData'
import {
  Droplets,
  Users,
  ShieldCheck,
  Heart,
  Search,
  Sparkles,
  PhoneCall,
  Activity,
  AlertTriangle,
} from 'lucide-react'
import { Suspense } from 'react'
import Link from 'next/link'

interface PageProps {
  searchParams: Promise<{
    blood_group?: string
    division?: string
    district?: string
    upazila?: string
  }>
}

function StatCard({
  icon,
  value,
  label,
  accent = false,
}: {
  icon: React.ReactNode
  value: string | number
  label: string
  accent?: boolean
}) {
  if (accent) {
    return (
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-red-600 via-rose-600 to-red-700 p-4 sm:p-5 text-white shadow-xl shadow-red-500/20 border border-red-400/30 flex items-center gap-3.5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-md border border-white/25">
          {icon}
        </div>
        <div className="min-w-0">
          <div className="text-2xl sm:text-3xl font-black tracking-tight leading-none drop-shadow-sm">
            {value}
          </div>
          <div className="text-[11px] font-bold text-red-100 uppercase tracking-wider mt-1">
            {label}
          </div>
        </div>
      </div>
    )
  }
  return (
    <div className="rounded-3xl border border-zinc-200/80 bg-white/80 dark:border-zinc-800/80 dark:bg-zinc-900/80 backdrop-blur-xl p-4 sm:p-5 flex items-center gap-3.5 shadow-sm">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200/60 dark:border-zinc-700">
        {icon}
      </div>
      <div className="min-w-0">
        <div className="text-2xl sm:text-3xl font-black tracking-tight leading-none text-zinc-900 dark:text-white">
          {value}
        </div>
        <div className="text-[11px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mt-1 truncate">
          {label}
        </div>
      </div>
    </div>
  )
}

export default async function Home({ searchParams }: PageProps) {
  const resolved = await searchParams
  const bloodGroup = resolved.blood_group || ''
  const division = resolved.division || ''
  const district = resolved.district || ''
  const upazila = resolved.upazila || ''
  const isFiltered = !!(bloodGroup || division || district || upazila)

  let donors: any[] = []
  let totalCommunityDonations = 0
  let totalRegisteredDonors = 0
  let availableDonorsNow = 0
  let errorMsg = ''

  try {
    const supabase = await createClient()

    const { data: allProfiles } = await supabase.from('profiles').select('*')
    const { data: allHistory } = await supabase.from('donation_history').select('user_id')

    if (allHistory) {
      totalCommunityDonations = allHistory.length
    }

    if (allProfiles) {
      totalRegisteredDonors = allProfiles.length
      allProfiles.forEach((p) => {
        const status = getCooldownStatus(p.last_donation_date, p.gender)
        if (p.is_available && status.isEligible) availableDonorsNow++
      })
    }

    let query = supabase
      .from('profiles')
      .select('*, donation_history(count)')
      .order('is_available', { ascending: false })
      .order('created_at', { ascending: false })

    if (bloodGroup) query = query.eq('blood_group', bloodGroup)
    if (division) query = query.eq('division', division)
    if (district) query = query.eq('district', district)
    if (upazila) query = query.eq('upazila', upazila)

    const { data, error } = await query
    if (error) throw error
    donors = data || []
  } catch {
    errorMsg = 'Failed to load live data. Please refresh the page.'
  }

  return (
    <div className="flex-1 w-full max-w-full overflow-x-hidden bg-grid-pattern">
      {/* ── Hero Section with Quick Blood Chips ── */}
      <section className="relative border-b border-red-100/70 dark:border-zinc-800 bg-gradient-to-b from-red-50/60 via-white to-white dark:from-zinc-950 dark:via-zinc-900/60 dark:to-zinc-900/20 py-8 sm:py-14">
        {/* Glow ambient background orbs */}
        <div className="absolute -top-16 -right-16 h-72 w-72 rounded-full bg-red-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 h-72 w-72 rounded-full bg-rose-500/10 blur-3xl pointer-events-none" />

        <div className="mx-auto max-w-6xl px-4 sm:px-6 relative z-10">
          {/* Emergency Tag */}
          <div className="inline-flex items-center gap-2 rounded-full bg-red-100/80 dark:bg-red-950/60 border border-red-200/80 dark:border-red-900/50 px-3.5 py-1.5 text-xs font-black text-red-700 dark:text-red-400 mb-4 shadow-2xs">
            <span className="h-2 w-2 rounded-full bg-red-600 animate-ping" />
            <span>Emergency Blood Finder · 100% Free Service</span>
          </div>

          {/* Main Titles */}
          <div className="max-w-2xl">
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-zinc-900 dark:text-white leading-[1.1]">
              Donate Blood. <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-rose-600">Save a Life.</span>
            </h1>
            <p className="mt-3 text-sm sm:text-base text-zinc-600 dark:text-zinc-300 font-medium leading-relaxed">
              Find verified blood donors across 64 districts in Bangladesh. Instant direct phone contact with ready donors.
            </p>
          </div>

          {/* 1-Click Blood Group Quick Selector */}
          <div className="mt-6 pt-4 border-t border-zinc-200/60 dark:border-zinc-800">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-red-500" />
                Quick 1-Tap Blood Group Select:
              </span>
              {bloodGroup && (
                <Link
                  href="/"
                  className="text-xs font-bold text-red-600 dark:text-red-400 hover:underline"
                >
                  Clear Group
                </Link>
              )}
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {bloodGroups.map((g) => {
                const isActive = bloodGroup === g
                const queryParams = new URLSearchParams()
                if (!isActive) queryParams.set('blood_group', g)
                if (division) queryParams.set('division', division)
                if (district) queryParams.set('district', district)
                if (upazila) queryParams.set('upazila', upazila)

                const url = queryParams.toString() ? `/?${queryParams.toString()}` : '/'

                return (
                  <Link
                    key={g}
                    href={url}
                    className={`h-11 sm:h-12 flex items-center justify-center rounded-2xl font-black text-sm transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-lg shadow-red-500/30 scale-105 border border-red-400'
                        : 'border border-zinc-200/80 bg-white/90 text-zinc-800 hover:border-red-300 hover:bg-red-50/50 hover:text-red-600 dark:border-zinc-800 dark:bg-zinc-900/90 dark:text-zinc-200 dark:hover:border-red-900'
                    }`}
                  >
                    {g}
                  </Link>
                )
              })}
            </div>
          </div>

          {/* Search Filter Form */}
          <div className="mt-6 sm:mt-8">
            <Suspense
              fallback={
                <div className="h-32 w-full animate-pulse rounded-3xl bg-zinc-100 dark:bg-zinc-800" />
              }
            >
              <SearchForm />
            </Suspense>
          </div>

          {/* Live Impact Stats Bar */}
          <div className="mt-6 sm:mt-8 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <StatCard
              accent
              icon={<Droplets className="h-6 w-6 fill-white text-white" />}
              value={totalCommunityDonations}
              label="Life-Saving Donations Logged"
            />
            <StatCard
              icon={<ShieldCheck className="h-6 w-6 text-emerald-500" />}
              value={availableDonorsNow}
              label="Donors Ready Right Now"
            />
            <StatCard
              icon={<Users className="h-6 w-6 text-red-500" />}
              value={totalRegisteredDonors}
              label="Registered Voluntary Donors"
            />
          </div>
        </div>
      </section>

      {/* ── Results Section ── */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-12">
        {/* Results Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white">
              {isFiltered ? 'Matching Blood Donors' : 'Available Blood Donors'}
            </h2>
            <span className="rounded-full bg-red-100 dark:bg-red-950/50 px-3 py-1 text-xs font-black text-red-700 dark:text-red-400 border border-red-200/60 dark:border-red-900/40">
              {donors.length} found
            </span>
          </div>

          {isFiltered && (
            <Link
              href="/"
              className="text-xs font-bold text-zinc-500 hover:text-red-600 dark:text-zinc-400 dark:hover:text-red-400"
            >
              Show All Donors →
            </Link>
          )}
        </div>

        {errorMsg && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700 dark:border-red-900/50 dark:bg-red-950/20 dark:text-red-400 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Donors Grid or Empty State */}
        {donors.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-6 text-center bg-white/70 dark:bg-zinc-900/70 rounded-3xl border border-zinc-200/70 dark:border-zinc-800/70 backdrop-blur-xl shadow-sm space-y-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-red-50 dark:bg-red-950/40 text-red-500 border border-red-100 dark:border-red-900/40">
              <Search className="h-8 w-8" />
            </div>

            <div className="max-w-md">
              <h3 className="text-lg font-black text-zinc-900 dark:text-white">
                No matching donors found in this area
              </h3>
              <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1.5">
                Try selecting &ldquo;All Upazilas&rdquo; or searching a broader district. If this is an emergency, call national hotlines directly.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 px-5 py-2.5 text-xs font-bold hover:bg-zinc-800 transition-all"
              >
                Reset All Filters
              </Link>
              <a
                href="tel:999"
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 text-white px-5 py-2.5 text-xs font-bold hover:bg-red-700 shadow-md shadow-red-500/20 transition-all"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                Call 999 Helpline
              </a>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {donors.map((donor) => (
              <DonorCard key={donor.id} donor={donor} />
            ))}
          </div>
        )}

        {/* ── Call to Action Banner ── */}
        <div className="mt-12 sm:mt-16 rounded-3xl border border-red-200/80 bg-gradient-to-br from-red-600 via-rose-600 to-red-700 p-6 sm:p-10 text-white shadow-xl shadow-red-500/15 relative overflow-hidden">
          <div className="absolute -top-16 -right-16 h-48 w-48 rounded-full bg-white/10 blur-2xl pointer-events-none" />
          <div className="relative flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="text-center sm:text-left space-y-1.5">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-red-100">
                <Heart className="h-3.5 w-3.5 fill-current" /> Free Voluntary Network
              </div>
              <h3 className="text-xl sm:text-2xl font-black tracking-tight">
                Be a Lifesaver in Your Community
              </h3>
              <p className="text-xs sm:text-sm text-red-100 max-w-lg">
                Join thousands of voluntary blood donors in Bangladesh. Register in under 2 minutes and help someone when they need it most.
              </p>
            </div>

            <Link
              href="/register"
              className="w-full sm:w-auto shrink-0 inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-white px-7 text-sm font-black text-red-600 shadow-lg hover:bg-zinc-50 active:scale-95 transition-all"
            >
              <Heart className="h-4 w-4 fill-red-500 text-red-500" />
              Register as Donor
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
