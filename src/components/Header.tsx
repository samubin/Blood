'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useRouter, usePathname } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import {
  Heart,
  User,
  LogOut,
  Menu,
  X,
  Search,
  Loader2,
  PhoneCall,
  Activity,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Sparkles,
} from 'lucide-react'
import { useState, useEffect } from 'react'
import ThemeToggle from '@/components/ThemeToggle'

const compatibilityData: Record<string, { giveTo: string[]; receiveFrom: string[]; desc: string }> = {
  'O-': {
    giveTo: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
    receiveFrom: ['O-'],
    desc: 'Universal Red Blood Cell Donor! Can give to anyone, but can only receive O-.',
  },
  'O+': {
    giveTo: ['O+', 'A+', 'B+', 'AB+'],
    receiveFrom: ['O+', 'O-'],
    desc: 'Most common blood type in Bangladesh. Can donate to all positive blood groups.',
  },
  'A-': {
    giveTo: ['A-', 'A+', 'AB-', 'AB+'],
    receiveFrom: ['A-', 'O-'],
    desc: 'Can donate to A and AB blood groups (both + and -).',
  },
  'A+': {
    giveTo: ['A+', 'AB+'],
    receiveFrom: ['A+', 'A-', 'O+', 'O-'],
    desc: 'Can receive blood from all A and O blood types.',
  },
  'B-': {
    giveTo: ['B-', 'B+', 'AB-', 'AB+'],
    receiveFrom: ['B-', 'O-'],
    desc: 'Can donate to B and AB blood groups.',
  },
  'B+': {
    giveTo: ['B+', 'AB+'],
    receiveFrom: ['B+', 'B-', 'O+', 'O-'],
    desc: 'Very prevalent in South Asia. Can receive from B and O groups.',
  },
  'AB-': {
    giveTo: ['AB-', 'AB+'],
    receiveFrom: ['AB-', 'A-', 'B-', 'O-'],
    desc: 'Can receive from all Rh-negative blood groups.',
  },
  'AB+': {
    giveTo: ['AB+'],
    receiveFrom: ['AB+', 'AB-', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-'],
    desc: 'Universal Recipient! Can receive blood safely from any blood group.',
  },
}

const emergencyHelplines = [
  { name: 'National Emergency Service', number: '999', desc: 'Ambulance & Emergency support 24/7' },
  { name: 'Quantum Foundation Blood Lab', number: '+880 1714 010869', desc: 'Central Blood Depot, Shantinagar, Dhaka' },
  { name: 'Bangladesh Red Crescent Blood Center', number: '+880 2 9116563', desc: 'Aurangzeb Road, Mohammadpur, Dhaka' },
  { name: 'Sandhani National Blood Bank', number: '+880 2 9668690', desc: 'Dhaka Medical College Unit' },
  { name: 'Police Blood Bank', number: '+880 1713 373373', desc: 'Central Police Hospital, Rajarbagh' },
  { name: 'Badhan Central Blood Bank', number: '+880 1534 982674', desc: 'TSC, University of Dhaka' },
]

export default function Header() {
  const router = useRouter()
  const pathname = usePathname()
  const supabase = createClient()

  const [email, setEmail] = useState<string | null>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  // Modals state
  const [showCompatibilityModal, setShowCompatibilityModal] = useState(false)
  const [selectedGroup, setSelectedGroup] = useState('O+')
  const [showEmergencyModal, setShowEmergencyModal] = useState(false)
  const [showEligibilityModal, setShowEligibilityModal] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setEmail(user?.email ?? null)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setEmail(session?.user?.email ?? null)
      if (event === 'SIGNED_OUT' || event === 'SIGNED_IN') {
        router.refresh()
      }
    })
    return () => {
      subscription.unsubscribe()
    }
  }, [supabase, router])

  const handleLogout = async () => {
    setMobileMenuOpen(false)
    setLoggingOut(true)
    await supabase.auth.signOut()
    setEmail(null)
    router.push('/')
    router.refresh()
    setLoggingOut(false)
  }

  const isCurrent = (path: string) => pathname === path

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-red-100/70 bg-white/85 backdrop-blur-xl dark:border-zinc-800/80 dark:bg-zinc-950/85 transition-all">
        <div className="mx-auto flex max-w-6xl h-16 items-center justify-between px-4 sm:px-6">
          {/* Logo & Brand */}
          <Link
            href="/"
            className="flex items-center gap-2.5 group focus:outline-none"
            onClick={() => setMobileMenuOpen(false)}
          >
            <div className="relative h-9 w-9 sm:h-10 sm:w-10 shrink-0 transition-transform group-hover:scale-105 flex items-center justify-center">
              <Image
                src="/logo.png"
                alt="Roktodan Logo"
                fill
                sizes="40px"
                className="object-contain drop-shadow-sm"
                priority
              />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1">
                <span className="text-lg sm:text-xl font-black tracking-tight text-zinc-900 dark:text-white">
                  Roktodan<span className="text-red-600 dark:text-red-500">.online</span>
                </span>
              </div>
              <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 tracking-wider -mt-1 hidden sm:block">
                Donate Blood · Save Lives
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1.5">
            <Link
              href="/"
              className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold transition-all ${
                isCurrent('/')
                  ? 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400'
                  : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800/60 dark:hover:text-white'
              }`}
            >
              <Search className="h-4 w-4 text-red-600 dark:text-red-500" />
              Find Donors
            </Link>

            <button
              type="button"
              onClick={() => setShowCompatibilityModal(true)}
              className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800/60 dark:hover:text-white transition-all cursor-pointer"
            >
              <Activity className="h-4 w-4 text-rose-500" />
              Blood Matching
            </button>

            <button
              type="button"
              onClick={() => setShowEligibilityModal(true)}
              className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800/60 dark:hover:text-white transition-all cursor-pointer"
            >
              <HelpCircle className="h-4 w-4 text-zinc-400" />
              Who Can Donate?
            </button>

            <button
              type="button"
              onClick={() => setShowEmergencyModal(true)}
              className="flex items-center gap-1.5 rounded-xl bg-red-50 hover:bg-red-100/80 text-red-700 dark:bg-red-950/30 dark:hover:bg-red-950/60 dark:text-red-400 px-3 py-2 text-xs sm:text-sm font-bold border border-red-200/60 dark:border-red-900/40 transition-all cursor-pointer"
            >
              <PhoneCall className="h-3.5 w-3.5 text-red-600 dark:text-red-400 animate-bounce" />
              Emergency Hotlines
            </button>
          </nav>

          {/* Desktop User Actions */}
          <div className="hidden lg:flex items-center gap-2">
            <ThemeToggle />
            {email ? (
              <div className="flex items-center gap-2">
                <Link
                  href="/dashboard"
                  className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-all border ${
                    isCurrent('/dashboard')
                      ? 'bg-red-600 text-white border-red-600 shadow-md shadow-red-500/20'
                      : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700'
                  }`}
                >
                  <User className="h-4 w-4" />
                  Dashboard
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-500 hover:bg-red-50 hover:text-red-600 hover:border-red-200 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-red-950/30 dark:hover:text-red-400 transition-all cursor-pointer disabled:opacity-60"
                  title="Logout"
                >
                  {loggingOut ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="rounded-xl px-4 py-2 text-xs sm:text-sm font-bold text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800 transition-all"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-md shadow-red-500/20 hover:from-red-700 hover:to-rose-700 active:scale-95 transition-all"
                >
                  <Heart className="h-4 w-4 fill-white/20" />
                  Register as Donor
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Right Bar */}
          <div className="flex items-center gap-1.5 lg:hidden">
            <ThemeToggle />

            <button
              type="button"
              onClick={() => setShowEmergencyModal(true)}
              aria-label="Emergency Hotlines"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400 border border-red-200/60 dark:border-red-900/40"
            >
              <PhoneCall className="h-4 w-4" />
            </button>

            {!email && (
              <Link
                href="/register"
                className="inline-flex items-center justify-center rounded-xl bg-red-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-red-700 transition-all"
              >
                Join Donor
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 transition-all cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="border-t border-zinc-200/80 bg-white/95 backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-950/95 lg:hidden animate-in">
            <div className="mx-auto max-w-6xl px-4 py-4 space-y-2">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-bold transition-all ${
                  isCurrent('/')
                    ? 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400'
                    : 'text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-900'
                }`}
              >
                <Search className="h-4 w-4 text-red-600" />
                Find Blood Donors
              </Link>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false)
                  setShowCompatibilityModal(true)
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-900"
              >
                <Activity className="h-4 w-4 text-rose-500" />
                Blood Compatibility Matrix
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false)
                  setShowEligibilityModal(true)
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-900"
              >
                <HelpCircle className="h-4 w-4 text-zinc-400" />
                Who Can Donate Blood?
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false)
                  setShowEmergencyModal(true)
                }}
                className="flex w-full items-center gap-3 rounded-xl bg-red-50 dark:bg-red-950/30 px-3.5 py-3 text-left text-sm font-bold text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/40"
              >
                <PhoneCall className="h-4 w-4 text-red-600" />
                Emergency Blood Hotlines
              </button>

              <div className="border-t border-zinc-100 dark:border-zinc-800 pt-3 mt-2">
                {email ? (
                  <div className="space-y-1.5">
                    <Link
                      href="/dashboard"
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-bold transition-all ${
                        isCurrent('/dashboard')
                          ? 'bg-red-600 text-white'
                          : 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-100'
                      }`}
                    >
                      <User className="h-4 w-4" />
                      My Donor Dashboard
                    </Link>

                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-bold text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/20"
                    >
                      {loggingOut ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
                      {loggingOut ? 'Logging out...' : 'Sign Out'}
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 py-3 text-sm font-bold text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                    >
                      Login
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 py-3 text-sm font-bold text-white shadow-md"
                    >
                      <Heart className="h-3.5 w-3.5 fill-white/30" />
                      Join as Donor
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* ── MODAL 1: Blood Compatibility Matrix ── */}
      {showCompatibilityModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in">
          <div className="w-full max-w-lg rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400">
                  <Activity className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-zinc-900 dark:text-white">
                    Blood Type Compatibility Chart
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Select your blood group to see who can give and receive blood
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCompatibilityModal(false)}
                className="rounded-full p-1.5 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Blood Type Selector */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                Select Blood Group:
              </label>
              <div className="grid grid-cols-4 gap-2">
                {Object.keys(compatibilityData).map((bg) => (
                  <button
                    key={bg}
                    type="button"
                    onClick={() => setSelectedGroup(bg)}
                    className={`h-11 rounded-xl font-extrabold text-sm transition-all cursor-pointer ${
                      selectedGroup === bg
                        ? 'bg-red-600 text-white shadow-md shadow-red-500/30 scale-105'
                        : 'border border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                    }`}
                  >
                    {bg}
                  </button>
                ))}
              </div>
            </div>

            {/* Dynamic Results Card */}
            {compatibilityData[selectedGroup] && (
              <div className="rounded-2xl border border-red-100 bg-red-50/50 dark:border-red-900/30 dark:bg-red-950/20 p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-600 font-extrabold text-white text-sm">
                    {selectedGroup}
                  </span>
                  <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    {compatibilityData[selectedGroup].desc}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="rounded-xl bg-white dark:bg-zinc-900 p-3 border border-zinc-200/70 dark:border-zinc-800">
                    <p className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Can Receive From:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {compatibilityData[selectedGroup].receiveFrom.map((g) => (
                        <span
                          key={g}
                          className="rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 text-xs font-black text-emerald-700 dark:text-emerald-300"
                        >
                          {g}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl bg-white dark:bg-zinc-900 p-3 border border-zinc-200/70 dark:border-zinc-800">
                    <p className="text-[11px] font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                      <Heart className="h-3.5 w-3.5 fill-current" /> Can Donate To:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {compatibilityData[selectedGroup].giveTo.map((g) => (
                        <span
                          key={g}
                          className="rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 px-2 py-0.5 text-xs font-black text-rose-700 dark:text-rose-300"
                        >
                          {g}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowCompatibilityModal(false)}
              className="w-full h-11 rounded-xl bg-zinc-900 text-white font-bold text-xs hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 transition-all cursor-pointer"
            >
              Close Guide
            </button>
          </div>
        </div>
      )}

      {/* ── MODAL 2: Emergency Helplines ── */}
      {showEmergencyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in">
          <div className="w-full max-w-lg rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400">
                  <PhoneCall className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-zinc-900 dark:text-white">
                    Emergency Blood Hotlines
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    24/7 Blood Bank & Emergency Support in Bangladesh
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowEmergencyModal(false)}
                className="rounded-full p-1.5 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2.5">
              {emergencyHelplines.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between rounded-2xl border border-zinc-200/80 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-800/50 hover:border-red-200 transition-all"
                >
                  <div className="min-w-0 pr-2">
                    <p className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-white truncate">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                      {item.desc}
                    </p>
                  </div>
                  <a
                    href={`tel:${item.number.replace(/\s+/g, '')}`}
                    className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:from-red-700 hover:to-rose-700 active:scale-95 transition-all"
                  >
                    <PhoneCall className="h-3.5 w-3.5" />
                    Call
                  </a>
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 p-3 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                Always verify blood group compatibility and screen for blood-borne diseases before transfusion.
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowEmergencyModal(false)}
              className="w-full h-11 rounded-xl bg-zinc-900 text-white font-bold text-xs hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 transition-all cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* ── MODAL 3: Donor Eligibility Guide ── */}
      {showEligibilityModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in">
          <div className="w-full max-w-lg rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-zinc-900 dark:text-white">
                    Who Can Donate Blood?
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Medical prerequisites & safety criteria in Bangladesh
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowEligibilityModal(false)}
                className="rounded-full p-1.5 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs text-zinc-700 dark:text-zinc-300">
              <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-3 bg-zinc-50/50 dark:bg-zinc-800/40 flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-zinc-900 dark:text-white">Age & Weight:</strong>
                  <p className="text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Age between 18 and 60 years. Minimum body weight: 45 kg for females and 50 kg for males.
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-3 bg-zinc-50/50 dark:bg-zinc-800/40 flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-zinc-900 dark:text-white">Interval Period (Cooldown):</strong>
                  <p className="text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Males can donate blood every <strong>90 days (3 months)</strong>. Females can donate every <strong>120 days (4 months)</strong>.
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-3 bg-zinc-50/50 dark:bg-zinc-800/40 flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-zinc-900 dark:text-white">Health & Hemoglobin:</strong>
                  <p className="text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Hemoglobin level minimum 12.5 g/dL. Blood pressure and pulse must be normal at donation time.
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-3 bg-zinc-50/50 dark:bg-zinc-800/40 flex items-start gap-2.5">
                <AlertCircle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-zinc-900 dark:text-white">Temporary Deferrals:</strong>
                  <p className="text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Cannot donate if suffering from fever, flu, or taking antibiotics within the past 7 days.
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowEligibilityModal(false)}
              className="w-full h-11 rounded-xl bg-zinc-900 text-white font-bold text-xs hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 transition-all cursor-pointer"
            >
              Got it, thanks!
            </button>
          </div>
        </div>
      )}
    </>
  )
}
