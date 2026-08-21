'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { createClient } from '@/utils/supabase/client'
import { bangladeshData, bloodGroups } from '@/utils/bangladeshData'
import {
  Heart,
  User,
  Mail,
  Lock,
  Phone,
  Loader2,
  Eye,
  EyeOff,
  ChevronDown,
  Calendar,
  MapPin,
  Building2,
  Map,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react'

const inputClass =
  'block w-full h-12 rounded-2xl border border-zinc-200/90 bg-white/95 px-4 text-sm font-semibold text-zinc-900 focus:border-red-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-red-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:focus:border-red-500 dark:focus:ring-red-900/30 transition-all placeholder:text-zinc-400'

const selectClass =
  'block w-full h-12 appearance-none rounded-2xl border border-zinc-200/90 bg-white/95 px-4 text-sm font-semibold text-zinc-900 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:focus:border-red-500 dark:focus:ring-red-900/30 disabled:opacity-40 transition-all cursor-pointer'

function FieldLabel({ children }: { children: React.ReactNode }) {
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

export default function RegisterPage() {
  const router = useRouter()
  const supabase = createClient()

  const [step, setStep] = useState<1 | 2 | 3>(1)

  // Step 1: Personal
  const [fullName, setFullName] = useState('')
  const [bloodGroup, setBloodGroup] = useState('')
  const [gender, setGender] = useState('male')
  const [phone, setPhone] = useState('')
  const [lastDonationDate, setLastDonationDate] = useState('')

  // Step 2: Location
  const [division, setDivision] = useState('')
  const [district, setDistrict] = useState('')
  const [upazila, setUpazila] = useState('')

  // Step 3: Account
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  const divisions = Object.keys(bangladeshData)
  const districts = division ? Object.keys(bangladeshData[division] || {}) : []
  const upazilas = division && district ? bangladeshData[division][district] || [] : []

  const handleDivisionChange = (val: string) => {
    setDivision(val)
    setDistrict('')
    setUpazila('')
  }
  const handleDistrictChange = (val: string) => {
    setDistrict(val)
    setUpazila('')
  }

  const handleStep1Next = (e: React.FormEvent) => {
    e.preventDefault()
    if (!fullName.trim() || !bloodGroup || !gender || !phone.trim()) {
      setErrorMsg('Please fill all required personal fields.')
      return
    }
    setErrorMsg('')
    setStep(2)
  }

  const handleStep2Next = (e: React.FormEvent) => {
    e.preventDefault()
    if (!division || !district || !upazila) {
      setErrorMsg('Please select your Division, District, and Upazila.')
      return
    }
    setErrorMsg('')
    setStep(3)
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.')
      return
    }
    setLoading(true)
    setErrorMsg('')
    setSuccessMsg('')

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            blood_group: bloodGroup,
            gender,
            phone: phone.trim(),
            last_donation_date: lastDonationDate || null,
            division,
            district,
            upazila,
          },
        },
      })

      if (error) throw error

      if (data?.session) {
        setSuccessMsg('Registration complete! Welcome to Roktodan.')
        setTimeout(() => {
          router.push('/dashboard')
          router.refresh()
        }, 1200)
      } else {
        setSuccessMsg('Registration successful! Please check your email to verify your account.')
        setLoading(false)
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Registration failed. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="flex-1 flex flex-col justify-center items-center px-4 py-12 bg-grid-pattern">
      <div className="w-full max-w-lg">
        {/* Brand Pill */}
        <div className="flex justify-center mb-6">
          <Link href="/" className="inline-flex items-center gap-2.5 rounded-full border border-red-200/80 bg-white/90 dark:border-zinc-800 dark:bg-zinc-900/90 px-4 py-2 shadow-sm backdrop-blur-md">
            <div className="relative h-7 w-7 flex items-center justify-center">
              <Image src="/logo.png" alt="Roktodan Logo" fill sizes="28px" className="object-contain" />
            </div>
            <span className="text-sm font-black tracking-tight text-zinc-900 dark:text-white">
              Roktodan<span className="text-red-600">.online</span>
            </span>
          </Link>
        </div>

        {/* Wizard Card */}
        <div className="rounded-3xl bg-white/90 dark:bg-zinc-900/90 backdrop-blur-2xl border border-zinc-200/80 dark:border-zinc-800 p-6 sm:p-8 shadow-xl shadow-red-950/5 space-y-5">
          {/* Header */}
          <div className="text-center space-y-1">
            <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
              Become a Blood Donor
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
              {step === 1 && 'Step 1 of 3: Personal & Blood Group'}
              {step === 2 && 'Step 2 of 3: Location in Bangladesh'}
              {step === 3 && 'Step 3 of 3: Account Credentials'}
            </p>
          </div>

          {/* Step Progress Indicators */}
          <div className="flex items-center justify-center gap-2">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`h-2 flex-1 rounded-full transition-all duration-300 ${
                  step >= s ? 'bg-gradient-to-r from-red-600 to-rose-600' : 'bg-zinc-200 dark:bg-zinc-800'
                }`}
              />
            ))}
          </div>

          {errorMsg && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm font-semibold text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400">
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs sm:text-sm font-semibold text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-400 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* ════════════════════ STEP 1: Personal Info ════════════════════ */}
          {step === 1 && (
            <form onSubmit={handleStep1Next} className="space-y-4">
              <div>
                <FieldLabel>Full Name *</FieldLabel>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. S.M. Mubin"
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <FieldLabel>Blood Group *</FieldLabel>
                  <SelectField value={bloodGroup} onChange={setBloodGroup}>
                    <option value="">Select Group</option>
                    {bloodGroups.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </SelectField>
                </div>
                <div>
                  <FieldLabel>Gender *</FieldLabel>
                  <SelectField value={gender} onChange={setGender}>
                    <option value="male">Male (90d interval)</option>
                    <option value="female">Female (120d interval)</option>
                  </SelectField>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <FieldLabel>Mobile Number (For direct calls) *</FieldLabel>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="017XXXXXXXX"
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </div>
                <div>
                  <FieldLabel>Last Donation Date (Optional)</FieldLabel>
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

              <button
                type="submit"
                className="w-full h-12 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 text-sm font-black text-white shadow-md shadow-red-500/25 hover:from-red-700 hover:to-rose-700 active:scale-[0.98] transition-all cursor-pointer mt-2"
              >
                <span>Continue to Location</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          )}

          {/* ════════════════════ STEP 2: Location ════════════════════ */}
          {step === 2 && (
            <form onSubmit={handleStep2Next} className="space-y-4">
              <div>
                <FieldLabel>Division *</FieldLabel>
                <div className="relative">
                  <SelectField value={division} onChange={handleDivisionChange}>
                    <option value="">Select Division</option>
                    {divisions.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </SelectField>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <FieldLabel>District *</FieldLabel>
                  <SelectField
                    value={district}
                    onChange={handleDistrictChange}
                    disabled={!division}
                  >
                    <option value="">{division ? 'Select District' : 'Choose Division First'}</option>
                    {districts.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </SelectField>
                </div>
                <div>
                  <FieldLabel>Upazila / Area *</FieldLabel>
                  <SelectField value={upazila} onChange={setUpazila} disabled={!district}>
                    <option value="">{district ? 'Select Upazila' : 'Choose District First'}</option>
                    {upazilas.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </SelectField>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="flex-1 h-12 flex items-center justify-center gap-1.5 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs font-bold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
                <button
                  type="submit"
                  className="flex-2 h-12 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 text-sm font-black text-white shadow-md hover:from-red-700 active:scale-[0.98] transition-all cursor-pointer"
                >
                  <span>Continue to Account</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          )}

          {/* ════════════════════ STEP 3: Credentials ════════════════════ */}
          {step === 3 && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <FieldLabel>Email Address *</FieldLabel>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    autoComplete="email"
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>

              <div>
                <FieldLabel>Password * (Minimum 6 characters)</FieldLabel>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    autoComplete="new-password"
                    className={`${inputClass} pl-10 pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="flex-1 h-12 flex items-center justify-center gap-1.5 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs font-bold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-2 h-12 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 text-sm font-black text-white shadow-md shadow-red-500/25 hover:from-red-700 active:scale-[0.98] disabled:opacity-80 transition-all cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Creating Account…
                    </>
                  ) : (
                    <>
                      <Heart className="h-4 w-4 fill-white/20" />
                      <span>Complete Registration</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          <div className="pt-2 text-center border-t border-zinc-100 dark:border-zinc-800">
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
              Already have an account?{' '}
              <Link
                href="/login"
                className="font-black text-red-600 hover:text-red-700 dark:text-red-400"
              >
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
