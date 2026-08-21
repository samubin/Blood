'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { bangladeshData, bloodGroups } from '@/utils/bangladeshData'
import { getCooldownStatus } from '@/utils/donationUtils'
import ConfirmationModal from '@/components/ConfirmationModal'
import DonationHistorySection, { DonationRecord } from '@/components/DonationHistorySection'
import {
  Save,
  User,
  Phone,
  Calendar,
  Loader2,
  ChevronDown,
  CheckCircle,
  Award,
  AlertTriangle,
  Heart,
  ShieldAlert,
  Settings,
  Activity,
  MapPin,
  Building2,
  Sparkles,
} from 'lucide-react'

export interface Profile {
  id: string
  full_name: string
  blood_group: string
  phone: string
  division: string
  district: string
  upazila: string
  last_donation_date: string | null
  is_available: boolean
  initial_donation_count: number
  gender: string
}

interface DashboardFormProps {
  initialProfile: Profile
  initialHistory: DonationRecord[]
}

const inputClass =
  'block w-full h-12 rounded-2xl border border-zinc-200/90 bg-white px-4 text-xs sm:text-sm font-semibold text-zinc-900 focus:border-red-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-red-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:focus:border-red-500 dark:focus:ring-red-900/30 transition-all placeholder:text-zinc-400'

const selectClass =
  'block w-full h-12 appearance-none rounded-2xl border border-zinc-200/90 bg-white px-4 text-xs sm:text-sm font-semibold text-zinc-900 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:focus:border-red-500 dark:focus:ring-red-900/30 disabled:opacity-40 transition-all cursor-pointer'

function Label({ children }: { children: React.ReactNode }) {
  return (
    <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
      {children}
    </label>
  )
}

function SelectField({
  value,
  onChange,
  disabled = false,
  children,
}: {
  value: string
  onChange: (v: string) => void
  disabled?: boolean
  children: React.ReactNode
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className={selectClass}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
    </div>
  )
}

function AlertBanner({
  type,
  children,
}: {
  type: 'error' | 'success' | 'warning'
  children: React.ReactNode
}) {
  const styles = {
    error: 'border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/20 dark:text-red-400',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-emerald-400',
    warning: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-amber-300',
  }
  return (
    <div className={`flex items-start gap-2.5 rounded-2xl border px-4 py-3.5 text-xs font-semibold ${styles[type]}`}>
      {type === 'success' && <CheckCircle className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600" />}
      {type === 'warning' && <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />}
      {type === 'error' && <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />}
      <div className="flex-1 leading-relaxed">{children}</div>
    </div>
  )
}

export default function DashboardForm({ initialProfile, initialHistory }: DashboardFormProps) {
  const router = useRouter()
  const supabase = createClient()

  const [activeTab, setActiveTab] = useState<'tracker' | 'profile'>('tracker')

  const [fullName, setFullName] = useState(initialProfile.full_name || '')
  const [bloodGroup, setBloodGroup] = useState(initialProfile.blood_group || '')
  const [gender, setGender] = useState(initialProfile.gender || 'male')
  const [phone, setPhone] = useState(initialProfile.phone || '')
  const [division, setDivision] = useState(initialProfile.division || '')
  const [district, setDistrict] = useState(initialProfile.district || '')
  const [upazila, setUpazila] = useState(initialProfile.upazila || '')
  const [lastDonationDate, setLastDonationDate] = useState(initialProfile.last_donation_date || '')
  const [isAvailable, setIsAvailable] = useState(initialProfile.is_available)
  const [togglingAvailability, setTogglingAvailability] = useState(false)

  const [initialDonationCount, setInitialDonationCount] = useState(initialProfile.initial_donation_count || 0)
  const [pendingBaselineInput, setPendingBaselineInput] = useState((initialProfile.initial_donation_count || 0).toString())
  const [isModalOpen, setIsModalOpen] = useState(false)

  const [history, setHistory] = useState<DonationRecord[]>(initialHistory)
  const [loading, setLoading] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  const divisions = Object.keys(bangladeshData)
  const districts = division ? Object.keys(bangladeshData[division] || {}) : []
  const upazilas = division && district ? bangladeshData[division][district] || [] : []

  const cooldownStatus = getCooldownStatus(lastDonationDate, gender)
  const totalUserDonations = initialDonationCount + history.length
  const effectiveIsAvailable = cooldownStatus.isEligible ? isAvailable : false

  useEffect(() => {
    if (!cooldownStatus.isEligible && isAvailable) setIsAvailable(false)
  }, [cooldownStatus.isEligible, isAvailable])

  // Auto-clear success messages
  useEffect(() => {
    if (successMsg) {
      const t = setTimeout(() => setSuccessMsg(''), 4000)
      return () => clearTimeout(t)
    }
  }, [successMsg])

  const handleDivisionChange = (val: string) => {
    setDivision(val)
    setDistrict('')
    setUpazila('')
  }
  const handleDistrictChange = (val: string) => {
    setDistrict(val)
    setUpazila('')
  }

  const handleHistoryChange = (updatedHistory: DonationRecord[]) => {
    setHistory(updatedHistory)
    if (updatedHistory.length > 0) {
      const latest = updatedHistory[0].donation_date
      setLastDonationDate(latest)
      const status = getCooldownStatus(latest, gender)
      if (!status.isEligible) setIsAvailable(false)
    }
  }

  const handleToggleAvailability = async () => {
    setErrorMsg('')
    setSuccessMsg('')

    if (!cooldownStatus.isEligible) return

    const nextVal = !isAvailable
    setTogglingAvailability(true)
    setIsAvailable(nextVal)

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_available: nextVal, updated_at: new Date().toISOString() })
        .eq('id', initialProfile.id)

      if (error) throw error
      setSuccessMsg(
        nextVal
          ? 'You are now marked as AVAILABLE for blood donation searches.'
          : 'You are now marked as UNAVAILABLE.'
      )
      router.refresh()
    } catch {
      setIsAvailable(!nextVal)
      setErrorMsg('Failed to update donation availability. Please try again.')
    } finally {
      setTogglingAvailability(false)
    }
  }

  const handleOpenBaselineModal = (e: React.FormEvent) => {
    e.preventDefault()
    setIsModalOpen(true)
  }

  const handleConfirmBaseline = async () => {
    const parsed = parseInt(pendingBaselineInput, 10)
    const validCount = isNaN(parsed) || parsed < 0 ? 0 : parsed
    setInitialDonationCount(validCount)
    setPendingBaselineInput(validCount.toString())
    setIsModalOpen(false)

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ initial_donation_count: validCount, updated_at: new Date().toISOString() })
        .eq('id', initialProfile.id)

      if (error) throw error
      setSuccessMsg(`Offline past donations set to ${validCount}!`)
      router.refresh()
    } catch {
      setErrorMsg('Failed to save past donations count.')
    }
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setSaveSuccess(false)
    setErrorMsg('')
    setSuccessMsg('')

    const finalAvailability = cooldownStatus.isEligible ? isAvailable : false

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: fullName,
          blood_group: bloodGroup,
          gender,
          phone,
          division,
          district,
          upazila,
          last_donation_date: lastDonationDate || null,
          is_available: finalAvailability,
          initial_donation_count: initialDonationCount,
          updated_at: new Date().toISOString(),
        })
        .eq('id', initialProfile.id)

      if (error) throw error
      setSaveSuccess(true)
      setSuccessMsg('Your profile details were updated successfully!')
      router.refresh()
      setTimeout(() => setSaveSuccess(false), 3000)
    } catch {
      setErrorMsg('Failed to update profile. Please check your network.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* ── Total Impact Stats Card ── */}
      <div className="rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 p-4 sm:p-6 shadow-xl shadow-red-950/5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-red-600 to-rose-600 text-white shadow-md shadow-red-500/25">
              <Award className="h-7 w-7" />
            </div>
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest text-red-600 dark:text-red-400">
                Life Saver Impact
              </div>
              <div className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white leading-tight">
                {totalUserDonations} {totalUserDonations === 1 ? 'Donation' : 'Donations'}
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Up to <strong className="text-red-600 dark:text-red-400 font-extrabold">{totalUserDonations * 3} lives</strong> potentially saved!
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200/60 dark:border-zinc-700 p-3 self-start sm:self-auto sm:text-right">
            <div className="text-[10px] font-black uppercase tracking-wider text-zinc-400">
              Medical Readiness
            </div>
            <div className="mt-1 text-xs font-extrabold">
              {cooldownStatus.isEligible ? (
                <span className="text-emerald-600 dark:text-emerald-400 flex items-center sm:justify-end gap-1">
                  <CheckCircle className="h-3.5 w-3.5" /> Ready to Donate
                </span>
              ) : (
                <span className="text-amber-600 dark:text-amber-400 flex items-center sm:justify-end gap-1">
                  <AlertTriangle className="h-3.5 w-3.5" /> {cooldownStatus.daysRemaining}d Recovery Left
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Segmented Tab Switcher ── */}
      <div className="flex rounded-2xl bg-zinc-100/90 dark:bg-zinc-800/90 p-1 gap-1 border border-zinc-200/50 dark:border-zinc-700/50">
        {(['tracker', 'profile'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`flex-1 flex items-center justify-center gap-2 rounded-xl py-3 text-xs sm:text-sm font-black transition-all cursor-pointer ${
              activeTab === tab
                ? 'bg-white text-zinc-900 shadow-md shadow-zinc-950/5 dark:bg-zinc-900 dark:text-white'
                : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            {tab === 'tracker' ? (
              <>
                <Activity className="h-4 w-4 text-red-600" />
                <span>Status &amp; History</span>
              </>
            ) : (
              <>
                <Settings className="h-4 w-4 text-zinc-500" />
                <span>Profile &amp; Location</span>
              </>
            )}
          </button>
        ))}
      </div>

      {/* Global Alerts */}
      {errorMsg && <AlertBanner type="error">{errorMsg}</AlertBanner>}
      {successMsg && <AlertBanner type="success">{successMsg}</AlertBanner>}

      {/* ══════════════════════════════ TAB 1: Status & History ══════════════════════════════ */}
      {activeTab === 'tracker' && (
        <div className="space-y-4">
          {/* Recovery alert */}
          {!cooldownStatus.isEligible && (
            <AlertBanner type="warning">
              <strong>Medical Recovery Period Active.</strong> Your last donation was on{' '}
              <strong>{lastDonationDate}</strong>. For your health, you must wait{' '}
              <strong>{cooldownStatus.daysRemaining} more days</strong> before your next donation (eligible on {cooldownStatus.nextEligibleDateStr}).
              Your profile is safely hidden from search results during this time.
            </AlertBanner>
          )}

          {/* Availability Toggle Switch */}
          <div className="rounded-3xl border border-zinc-200/80 bg-white/90 dark:border-zinc-800 dark:bg-zinc-900/90 backdrop-blur-xl p-4 sm:p-5 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm sm:text-base font-extrabold text-zinc-900 dark:text-white flex items-center gap-2">
                  <span>Donor Search Visibility</span>
                  {togglingAvailability && <Loader2 className="h-4 w-4 animate-spin text-red-600" />}
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-sm">
                  {!cooldownStatus.isEligible
                    ? `Hidden during recovery (${cooldownStatus.daysRemaining} days remaining).`
                    : effectiveIsAvailable
                    ? 'Your profile is publicly searchable. Patients in emergency can call you.'
                    : 'Your profile is currently hidden from search.'}
                </p>
              </div>

              <button
                type="button"
                disabled={togglingAvailability || !cooldownStatus.isEligible}
                onClick={handleToggleAvailability}
                role="switch"
                aria-checked={effectiveIsAvailable}
                className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full transition-colors cursor-pointer focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed ${
                  effectiveIsAvailable ? 'bg-emerald-500' : 'bg-zinc-300 dark:bg-zinc-700'
                }`}
              >
                <span
                  className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-md transition-transform ${
                    effectiveIsAvailable ? 'translate-x-7' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Past Baseline Offline Donations */}
          <div className="rounded-3xl border border-zinc-200/80 bg-white/90 dark:border-zinc-800 dark:bg-zinc-900/90 backdrop-blur-xl p-4 sm:p-5 shadow-sm space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-red-50 dark:bg-red-950/40 text-red-600">
                <Heart className="h-4 w-4 fill-current" />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-extrabold text-zinc-900 dark:text-white">
                  Past Offline Donations
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  How many times did you donate before joining this website?
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <input
                type="number"
                min="0"
                max="250"
                value={pendingBaselineInput}
                onChange={(e) => setPendingBaselineInput(e.target.value)}
                placeholder="e.g. 10"
                className={`${inputClass} flex-1`}
              />
              <button
                type="button"
                onClick={handleOpenBaselineModal}
                className="h-12 px-5 rounded-2xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-black hover:bg-zinc-800 dark:hover:bg-white transition-all cursor-pointer shrink-0"
              >
                Update Baseline
              </button>
            </div>
            <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
              Saved count: <strong className="text-zinc-700 dark:text-zinc-300">{initialDonationCount} previous donations</strong>
            </p>
          </div>

          {/* History Timeline */}
          <DonationHistorySection
            userId={initialProfile.id}
            gender={gender}
            initialHistory={history}
            onHistoryChange={handleHistoryChange}
          />
        </div>
      )}

      {/* ══════════════════════════════ TAB 2: Profile & Location ══════════════════════════════ */}
      {activeTab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="rounded-3xl border border-zinc-200/80 bg-white/90 dark:border-zinc-800 dark:bg-zinc-900/90 backdrop-blur-xl p-4 sm:p-6 shadow-sm space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-red-600 dark:text-red-400 flex items-center gap-1.5">
              <User className="h-3.5 w-3.5" /> Personal Information
            </h3>

            <div>
              <Label>Full Name *</Label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label>Blood Group *</Label>
                <SelectField value={bloodGroup} onChange={setBloodGroup}>
                  {bloodGroups.map((g) => (
                    <option key={g} value={g}>
                      {g} Group
                    </option>
                  ))}
                </SelectField>
              </div>
              <div>
                <Label>Gender *</Label>
                <SelectField value={gender} onChange={setGender}>
                  <option value="male">Male (90 days interval)</option>
                  <option value="female">Female (120 days interval)</option>
                </SelectField>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label>Mobile Number (For direct calls) *</Label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>
              <div>
                <Label>Last Donation Date</Label>
                <div className="relative">
                  <Calendar className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                  <input
                    type="date"
                    value={lastDonationDate}
                    onChange={(e) => setLastDonationDate(e.target.value)}
                    max={new Date().toISOString().split('T')[0]}
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Location details card */}
          <div className="rounded-3xl border border-zinc-200/80 bg-white/90 dark:border-zinc-800 dark:bg-zinc-900/90 backdrop-blur-xl p-4 sm:p-6 shadow-sm space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-red-600 dark:text-red-400 flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" /> Location in Bangladesh
            </h3>

            <div>
              <Label>Division *</Label>
              <SelectField value={division} onChange={handleDivisionChange}>
                <option value="">Select Division</option>
                {divisions.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </SelectField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label>District *</Label>
                <SelectField value={district} onChange={handleDistrictChange} disabled={!division}>
                  <option value="">Select District</option>
                  {districts.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </SelectField>
              </div>
              <div>
                <Label>Upazila / Area *</Label>
                <SelectField value={upazila} onChange={setUpazila} disabled={!district}>
                  <option value="">Select Upazila</option>
                  {upazilas.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </SelectField>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`flex w-full h-12 items-center justify-center gap-2 rounded-2xl text-sm font-black text-white shadow-md active:scale-[0.98] transition-all cursor-pointer disabled:cursor-not-allowed ${
              saveSuccess
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 shadow-red-500/25 disabled:opacity-80'
            }`}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving Changes…
              </>
            ) : saveSuccess ? (
              <>
                <CheckCircle className="h-4 w-4" />
                Changes Saved!
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Profile &amp; Location
              </>
            )}
          </button>
        </form>
      )}

      {/* Confirmation Modal for baseline */}
      <ConfirmationModal
        isOpen={isModalOpen}
        count={parseInt(pendingBaselineInput, 10) || 0}
        onConfirm={handleConfirmBaseline}
        onCancel={() => setIsModalOpen(false)}
      />
    </div>
  )
}
