'use client'

import { useState } from 'react'
import { MapPin, Phone, Calendar, Clock, Award, Check, Copy, ShieldCheck, Heart } from 'lucide-react'
import { getCooldownStatus } from '@/utils/donationUtils'

interface DonorCardProps {
  donor: {
    id: string
    full_name: string
    blood_group: string
    phone: string
    gender?: string
    division: string
    district: string
    upazila: string
    last_donation_date: string | null
    is_available: boolean
    initial_donation_count?: number
    donation_history?: { count: number }[]
  }
}

export default function DonorCard({ donor }: DonorCardProps) {
  const [copied, setCopied] = useState(false)

  const cooldown = getCooldownStatus(donor.last_donation_date, donor.gender)
  const canCall = donor.is_available && cooldown.isEligible
  const platformDonations = donor.donation_history?.[0]?.count || 0
  const totalDonations = (donor.initial_donation_count || 0) + platformDonations

  const handleCopyPhone = () => {
    if (!donor.phone) return
    navigator.clipboard.writeText(donor.phone)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="group relative flex flex-col rounded-3xl border border-zinc-200/70 bg-white/90 dark:border-zinc-800/80 dark:bg-zinc-900/90 backdrop-blur-xl overflow-hidden shadow-sm hover:shadow-xl hover:border-red-300 dark:hover:border-red-900/60 transition-all duration-300">
      {/* Top Card Body */}
      <div className="p-4 sm:p-5 flex-1 space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          {/* Blood Group 3D-styled Badge */}
          <div className="flex flex-col items-center justify-center h-14 w-14 shrink-0 rounded-2xl bg-gradient-to-br from-red-600 via-rose-600 to-red-700 text-white shadow-md shadow-red-500/25 border border-red-400/30">
            <span className="text-base font-black tracking-tight leading-none drop-shadow-sm">
              {donor.blood_group}
            </span>
            <span className="text-[9px] font-bold uppercase tracking-widest text-red-100 mt-0.5">
              Blood
            </span>
          </div>

          {/* Donor details */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-1">
              <h3 className="text-sm sm:text-base font-extrabold text-zinc-900 dark:text-white leading-tight line-clamp-1 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                {donor.full_name}
              </h3>
            </div>

            {/* Location */}
            <div className="flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-red-500" />
              <span className="truncate font-medium">
                {[donor.upazila, donor.district].filter(Boolean).join(', ') || donor.division || 'Bangladesh'}
              </span>
            </div>

            {/* Badges row */}
            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              {totalDonations > 0 ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-red-50 dark:bg-red-950/40 border border-red-200/60 dark:border-red-900/30 px-2 py-0.5 text-[10px] font-black text-red-700 dark:text-red-400">
                  <Award className="h-3 w-3" />
                  {totalDonations}x Life Saver
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 text-[10px] font-bold text-zinc-600 dark:text-zinc-400">
                  <Heart className="h-2.5 w-2.5 text-red-500" />
                  New Donor
                </span>
              )}

              {donor.gender && (
                <span className="rounded-full bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 capitalize">
                  {donor.gender}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Live Availability status indicator */}
        <div className="rounded-2xl bg-zinc-50/80 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-800 p-2.5 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span
              className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                canCall ? 'bg-emerald-500 pulse-active' : 'bg-zinc-300 dark:bg-zinc-600'
              }`}
            />
            <span className="font-bold text-zinc-700 dark:text-zinc-300">
              {canCall ? 'Ready to Donate Now' : 'Currently Unavailable'}
            </span>
          </div>

          <div className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
            {cooldown.daysSince === null ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5" /> First-time
              </span>
            ) : !cooldown.isEligible ? (
              <span className="text-amber-600 dark:text-amber-400 font-bold">
                Recovery: {cooldown.daysRemaining}d left
              </span>
            ) : (
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                Eligible ✓
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Action Buttons Footer */}
      <div className="border-t border-zinc-100 dark:border-zinc-800 p-3 bg-zinc-50/50 dark:bg-zinc-900/50 flex gap-2">
        {canCall ? (
          <>
            <a
              href={`tel:${donor.phone}`}
              className="flex-1 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 px-4 text-xs sm:text-sm font-extrabold text-white shadow-md shadow-red-500/20 hover:from-red-700 hover:to-rose-700 active:scale-95 transition-all"
            >
              <Phone className="h-4 w-4" />
              <span>Call Now</span>
            </a>

            <button
              type="button"
              onClick={handleCopyPhone}
              title="Copy phone number"
              className="flex h-11 px-3 items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 text-xs font-bold transition-all cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" />
                  <span className="text-[11px] text-emerald-600 font-bold">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-zinc-500" />
                  <span className="text-[11px]">Copy</span>
                </>
              )}
            </button>
          </>
        ) : (
          <div className="w-full flex h-11 items-center justify-center gap-2 rounded-xl bg-zinc-100 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500 text-xs font-bold select-none cursor-not-allowed">
            <Clock className="h-4 w-4" />
            <span>
              {!cooldown.isEligible
                ? `Available in ${cooldown.daysRemaining} days`
                : 'Donor is temporarily inactive'}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
