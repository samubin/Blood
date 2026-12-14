'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState, type FormEvent } from 'react'
import { ArrowLeft, CheckCircle, KeyRound, LockKeyhole, MailCheck, UserRound } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { configured } from '@/utils/supabase/config'
import Resend from './Resend'
import { useLanguage } from './Language'
import { authError, EmailField, offlineMessage, PasswordField, SubmitButton } from './AccountFields'

export default function AuthForm({
  mode,
  expired = false,
}: {
  mode: 'login' | 'forgot' | 'reset'
  expired?: boolean
}) {
  const router = useRouter()
  const { bn } = useLanguage()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [unconfirmed, setUnconfirmed] = useState('')
  const [ready, setReady] = useState<boolean | null>(configured ? null : false)
  const login = mode === 'login'
  const reset = mode === 'reset'

  useEffect(() => {
    if (!reset || !configured) return
    const { data } = createClient().auth.onAuthStateChange((event, session) => {
      if (event === 'INITIAL_SESSION' || event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN') {
        setReady(!!session)
      }
    })
    return () => data.subscription.unsubscribe()
  }, [reset])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email')).trim()
    const password = String(form.get('password'))
    if (reset && password !== form.get('confirmation')) {
      setError(bn ? 'পাসওয়ার্ড দুটি মিলছে না।' : 'The passwords do not match.')
      return
    }

    setPending(true)
    setUnconfirmed('')
    setError('')
    try {
      const { auth } = createClient()
      const { error } = login
        ? await auth.signInWithPassword({ email, password })
        : reset
          ? await auth.updateUser({ password })
          : await auth.resetPasswordForEmail(email, {
              redirectTo: window.location.origin + '/reset-password',
            })
      if (error) {
        if (login && error.code === 'email_not_confirmed') setUnconfirmed(email)
        setError(authError(error.code, bn))
      } else if (login) {
        router.replace('/dashboard')
        router.refresh()
      } else {
        if (reset) await auth.signOut({ scope: 'local' })
        setDone(true)
      }
    } catch {
      setError(offlineMessage(bn))
    } finally {
      setPending(false)
    }
  }

  const Icon = login ? UserRound : reset ? (done ? CheckCircle : LockKeyhole) : done ? MailCheck : KeyRound
  const title = login
    ? bn
      ? 'লগ ইন করুন'
      : 'Donor login'
    : reset
      ? done
        ? bn
          ? 'পাসওয়ার্ড বদলেছে'
          : 'Password updated'
        : bn
          ? 'নতুন পাসওয়ার্ড দিন'
          : 'Set a new password'
      : done
        ? bn
          ? 'ইমেইল দেখুন'
          : 'Check your email'
        : bn
          ? 'পাসওয়ার্ড ভুলে গেছেন?'
          : 'Forgot your password?'
  const subtitle = login
    ? bn
      ? 'আপনার প্রোফাইল ও রক্তদানের তথ্য হালনাগাদ করুন।'
      : 'Manage your profile, availability and donations.'
    : reset
      ? done
        ? bn
          ? 'নতুন পাসওয়ার্ড দিয়ে লগ ইন করুন।'
          : 'Log in with your new password.'
        : ''
      : done
        ? bn
          ? 'ইমেইলের লিংকটি এই ডিভাইসের একই ব্রাউজারে খুলুন। না পেলে স্প্যাম ফোল্ডার দেখুন।'
          : 'Open the reset link on this device, in the same browser. Check your spam folder if you don’t see it.'
        : bn
          ? 'নিবন্ধনের ইমেইল দিন। আমরা একটি লিংক পাঠাব।'
          : 'Enter your account email to receive a reset link.'

  return (
    <div className="account-page">
      <div className="panel account-card stack">
        <div className="account-heading">
          <Icon size={34} />
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
          {expired && !done && (
            <p role="alert" className="notice error">
              {bn
                ? 'লিংকটির মেয়াদ শেষ অথবা এটি ইতিমধ্যে ব্যবহার করা হয়েছে।'
                : 'That link has expired or was already used.'}
            </p>
          )}
        </div>
        {!done &&
          (reset && !ready ? (
            ready === null ? (
              <p>{bn ? 'লিংক যাচাই হচ্ছে…' : 'Checking your link…'}</p>
            ) : (
              <>
                <p>{bn ? 'লিংকটি অকার্যকর বা মেয়াদ শেষ।' : 'This link is invalid or has expired.'}</p>
                <Link prefetch={false} className="button" href="/forgot-password">
                  {bn ? 'নতুন লিংক নিন' : 'Request another link'}
                </Link>
              </>
            )
          ) : (
            <form className="stack" onSubmit={submit}>
              {!reset && <EmailField />}
              {(login || reset) && <PasswordField current={login} />}
              {reset && <PasswordField confirm />}
              {login && (
                <Link prefetch={false} className="text-link" href="/forgot-password">
                  {bn ? 'পাসওয়ার্ড ভুলে গেছেন?' : 'Forgot password?'}
                </Link>
              )}
              {error && (
                <p className="notice error" role="alert">
                  {error}
                </p>
              )}
              {unconfirmed && <Resend email={unconfirmed} />}
              <SubmitButton pending={pending}>
                {login
                  ? bn
                    ? 'লগ ইন'
                    : 'Log in'
                  : reset
                    ? bn
                      ? 'সংরক্ষণ করুন'
                      : 'Save password'
                    : bn
                      ? 'লিংক পাঠান'
                      : 'Send reset link'}
              </SubmitButton>
            </form>
          ))}
        <p className="account-foot">
          {login ? (
            <>
              {bn ? 'নতুন রক্তদাতা? ' : 'New to Roktodan? '}
              <Link prefetch={false} className="text-link" href="/register">
                {bn ? 'নিবন্ধন করুন' : 'Become a donor'}
              </Link>
            </>
          ) : (
            <Link prefetch={false} className="text-link" href="/login">
              <ArrowLeft size={16} />
              {bn ? 'লগ ইন' : 'Back to login'}
            </Link>
          )}
        </p>
      </div>
    </div>
  )
}
