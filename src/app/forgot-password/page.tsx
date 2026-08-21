'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { createClient } from '@/utils/supabase/client'
import { Mail, Loader2, CheckCircle, ArrowLeft, KeyRound } from 'lucide-react'

const inputClass =
  'block w-full h-12 rounded-2xl border border-zinc-200/90 bg-white/95 px-4 text-sm font-semibold text-zinc-900 focus:border-red-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-red-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:focus:border-red-500 dark:focus:ring-red-900/30 transition-all placeholder:text-zinc-400'

export default function ForgotPasswordPage() {
  const supabase = createClient()

  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg('')

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      })

      if (error) throw error
      setSent(true)
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to send reset email. Please try again.')
    } finally {
      setLoading(false)
    }
  }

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

        {/* Card */}
        <div className="rounded-3xl bg-white/90 dark:bg-zinc-900/90 backdrop-blur-2xl border border-zinc-200/80 dark:border-zinc-800 p-6 sm:p-8 shadow-xl shadow-red-950/5 space-y-5">
          {sent ? (
            <div className="text-center py-4 space-y-4">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
                <CheckCircle className="h-8 w-8" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-zinc-900 dark:text-white">Check Your Email</h1>
                <p className="mt-2 text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  We sent a password reset link to{' '}
                  <strong className="text-zinc-800 dark:text-zinc-200 font-bold">{email}</strong>.
                  Please click the link to set your new password.
                </p>
              </div>
              <p className="text-xs text-zinc-400">
                Didn&apos;t receive it? Check your spam or{' '}
                <button
                  type="button"
                  onClick={() => {
                    setSent(false)
                    setEmail('')
                  }}
                  className="text-red-600 dark:text-red-400 font-bold hover:underline cursor-pointer"
                >
                  try again
                </button>
                .
              </p>
              <div className="pt-3">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Sign In
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="text-center space-y-1">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 dark:bg-red-950/40 text-red-600 mb-2">
                  <KeyRound className="h-6 w-6" />
                </div>
                <h1 className="text-2xl font-black text-zinc-900 dark:text-white tracking-tight">
                  Forgot Password?
                </h1>
                <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
                  Enter your registered email and we&apos;ll send you a recovery link.
                </p>
              </div>

              {errorMsg && (
                <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm font-semibold text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400">
                  {errorMsg}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Email Address
                  </label>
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

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-12 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 text-sm font-black text-white shadow-md shadow-red-500/25 hover:from-red-700 hover:to-rose-700 active:scale-[0.98] disabled:opacity-80 transition-all cursor-pointer mt-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Sending Link…
                    </>
                  ) : (
                    'Send Reset Link'
                  )}
                </button>
              </form>

              <div className="pt-2 text-center border-t border-zinc-100 dark:border-zinc-800">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
