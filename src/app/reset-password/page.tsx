'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { createClient } from '@/utils/supabase/client'
import { Lock, Loader2, Eye, EyeOff, CheckCircle, AlertTriangle, KeyRound } from 'lucide-react'

const inputClass =
  'block w-full h-12 rounded-2xl border border-zinc-200/90 bg-white/95 px-4 text-sm font-semibold text-zinc-900 focus:border-red-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-red-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:focus:border-red-500 dark:focus:ring-red-900/30 transition-all placeholder:text-zinc-400'

function PasswordStrengthBar({ password }: { password: string }) {
  const strength = !password
    ? 0
    : password.length < 6
    ? 1
    : password.length < 10
    ? 2
    : /[A-Z]/.test(password) && /[0-9]/.test(password)
    ? 4
    : 3

  const labels = ['', 'Too short', 'Weak', 'Good', 'Strong']
  const colors = ['', 'bg-red-500', 'bg-amber-500', 'bg-blue-500', 'bg-emerald-500']

  if (!password) return null

  return (
    <div className="mt-2 space-y-1">
      <div className="flex gap-1.5">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
              i <= strength ? colors[strength] : 'bg-zinc-200 dark:bg-zinc-700'
            }`}
          />
        ))}
      </div>
      <p
        className={`text-[11px] font-bold ${
          strength <= 1
            ? 'text-red-500'
            : strength === 2
            ? 'text-amber-500'
            : strength === 3
            ? 'text-blue-500'
            : 'text-emerald-500'
        }`}
      >
        Password strength: {labels[strength]}
      </p>
    </div>
  )
}

function ResetPasswordForm() {
  const router = useRouter()
  const supabase = createClient()

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [sessionReady, setSessionReady] = useState(false)

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setSessionReady(true)
      }
    })
    return () => subscription.unsubscribe()
  }, [supabase])

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) setSessionReady(true)
    })
  }, [supabase])

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.')
      return
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please re-enter.')
      return
    }

    setLoading(true)

    try {
      const { error } = await supabase.auth.updateUser({ password })
      if (error) throw error

      setSuccess(true)
      await supabase.auth.signOut()
      setTimeout(() => router.push('/login'), 2000)
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update password. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="text-center py-6 space-y-4">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
          <CheckCircle className="h-8 w-8" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-zinc-900 dark:text-white">Password Updated!</h1>
          <p className="mt-2 text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
            Your new password has been set. Redirecting you to login…
          </p>
        </div>
        <div className="flex items-center justify-center gap-2 text-xs font-bold text-zinc-400">
          <Loader2 className="h-4 w-4 animate-spin text-red-500" />
          <span>Opening login page…</span>
        </div>
      </div>
    )
  }

  if (!sessionReady) {
    return (
      <div className="text-center py-6 space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400">
          <AlertTriangle className="h-7 w-7" />
        </div>
        <div>
          <h1 className="text-xl font-black text-zinc-900 dark:text-white">Invalid or Expired Link</h1>
          <p className="mt-2 text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
            This password recovery link is no longer valid. Please request a fresh one.
          </p>
        </div>
        <Link
          href="/forgot-password"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 px-6 text-xs font-extrabold text-white shadow-md hover:from-red-700 transition-all"
        >
          Request New Link
        </Link>
      </div>
    )
  }

  return (
    <>
      <div className="text-center space-y-1">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 dark:bg-red-950/40 text-red-600 mb-2">
          <KeyRound className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-black text-zinc-900 dark:text-white tracking-tight">
          Set New Password
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
          Choose a secure password with at least 6 characters.
        </p>
      </div>

      {errorMsg && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm font-semibold text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleReset} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
            New Password
          </label>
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
          <PasswordStrengthBar password={password} />
        </div>

        <div>
          <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
            Confirm Password
          </label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400 pointer-events-none" />
            <input
              type={showConfirm ? 'text' : 'password'}
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              autoComplete="new-password"
              className={`${inputClass} pl-10 pr-12 ${
                confirmPassword && confirmPassword !== password
                  ? 'border-red-400 focus:border-red-500'
                  : confirmPassword && confirmPassword === password
                  ? 'border-emerald-400 focus:border-emerald-500'
                  : ''
              }`}
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
            >
              {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {confirmPassword && confirmPassword !== password && (
            <p className="mt-1 text-xs font-semibold text-red-500">Passwords do not match</p>
          )}
          {confirmPassword && confirmPassword === password && (
            <p className="mt-1 text-xs font-semibold text-emerald-600 flex items-center gap-1">
              <CheckCircle className="h-3.5 w-3.5" /> Passwords match
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading || (!!confirmPassword && password !== confirmPassword)}
          className="w-full h-12 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 text-sm font-black text-white shadow-md shadow-red-500/25 hover:from-red-700 hover:to-rose-700 active:scale-[0.98] disabled:opacity-70 transition-all cursor-pointer mt-2"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving Password…
            </>
          ) : (
            'Save New Password'
          )}
        </button>
      </form>
    </>
  )
}

export default function ResetPasswordPage() {
  return (
    <div className="flex-1 flex flex-col justify-center items-center px-4 py-12 bg-grid-pattern">
      <div className="w-full max-w-md">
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

        <div className="rounded-3xl bg-white/90 dark:bg-zinc-900/90 backdrop-blur-2xl border border-zinc-200/80 dark:border-zinc-800 p-6 sm:p-8 shadow-xl shadow-red-950/5 space-y-5">
          <Suspense
            fallback={
              <div className="p-8 flex items-center justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-red-600" />
              </div>
            }
          >
            <ResetPasswordForm />
          </Suspense>
        </div>
      </div>
    </div>
  )
}
