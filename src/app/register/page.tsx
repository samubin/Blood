'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useRef, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, MailCheck } from 'lucide-react'
import Resend from '@/components/Resend'
import { createClient } from '@/utils/supabase/client'
import { useLanguage } from '@/components/Language'
import {
  authError,
  blankProfile,
  EmailField,
  offlineMessage,
  PasswordField,
  profileData,
  ProfileFields,
  SubmitButton,
} from '@/components/AccountFields'

export default function RegisterPage() {
  const { bn } = useLanguage()
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [profile, setProfile] = useState(blankProfile)
  const [step, setStep] = useState(1)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)

  function goTo(next: number) {
    setError('')
    setStep(next)
    heading.current?.focus()
    heading.current?.scrollIntoView({ block: 'start' })
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const details = profileData(profile)
    if (step === 1) {
      if (!details.full_name || !details.phone) {
        setError(
          bn
            ? 'নাম এবং সঠিক বাংলাদেশি মোবাইল নম্বর লিখুন।'
            : 'Enter your name and a valid Bangladeshi mobile number.',
        )
        return
      }
      goTo(2)
      return
    }

    const form = new FormData(event.currentTarget)
    setEmail(String(form.get('email')).trim())
    setPending(true)
    setError('')
    try {
      const { data, error } = await createClient().auth.signUp({
        email: String(form.get('email')).trim(),
        password: String(form.get('password')),
        options: { data: details, emailRedirectTo: window.location.origin + '/login' },
      })
      if (error) setError(authError(error.code, bn))
      else if (data.session) {
        router.replace('/dashboard')
        router.refresh()
      } else goTo(3)
    } catch {
      setError(offlineMessage(bn))
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="account-page">
      <div className={'panel account-card stack' + (step === 1 ? ' wide' : '')}>
        <div className="account-heading">
          {step < 3 ? (
            <div className="steps">
              <span>
                {bn
                  ? step === 1
                    ? '১ / ২ · দাতার তথ্য'
                    : '২ / ২ · অ্যাকাউন্ট'
                  : step === 1
                    ? '1 of 2 · Donor details'
                    : '2 of 2 · Account'}
              </span>
              <div>
                <i />
                <i data-filled={step === 2} />
              </div>
            </div>
          ) : (
            <MailCheck size={38} />
          )}
          <h1 tabIndex={-1} ref={heading}>
            {step === 1
              ? bn
                ? 'রক্তদাতা হোন'
                : 'Become a donor'
              : step === 2
                ? bn
                  ? 'অ্যাকাউন্ট তৈরি করুন'
                  : 'Create your account'
                : bn
                  ? 'ইমেইল দেখুন'
                  : 'Check your email'}
          </h1>
          <p>
            {step === 1
              ? bn
                ? 'যে এলাকায় রক্ত দিতে পারবেন, সেই এলাকার তথ্য দিন।'
                : 'Choose the area where you can meet people to donate.'
              : step === 2
                ? bn
                  ? 'পরে এই তথ্য দিয়ে লগ ইন করতে পারবেন।'
                  : 'Use these details to log in and manage your availability.'
                : bn
                  ? 'ইমেইল নিশ্চিত করতে লিংকটি একই ব্রাউজারে খুলুন। না পেলে স্প্যাম ফোল্ডার দেখুন।'
                  : 'Open your confirmation link in this browser. Check your spam folder if you don’t see it.'}
          </p>
        </div>
        {step < 3 && (
          <form onSubmit={submit} className="stack">
            <fieldset disabled={step !== 1 || pending} className="stack" hidden={step !== 1}>
              <ProfileFields value={profile} onChange={setProfile} />
            </fieldset>
            <fieldset className="stack" hidden={step !== 2} disabled={step !== 2 || pending}>
              <EmailField />
              <PasswordField />
              <label className="consent">
                <input type="checkbox" name="consent" required />
                <span>
                  {bn
                    ? 'আমি সম্মতি দিচ্ছি যে সার্চে আমার নাম, ফোন নম্বর, রক্তের গ্রুপ, এলাকা ও রক্তদানের সংখ্যা দেখা যাবে। পরে প্রোফাইল লুকাতে পারব।'
                    : 'I agree to show my name, phone number, blood group, area and donation count in search. I can hide my listing anytime.'}
                </span>
              </label>
            </fieldset>
            {error && (
              <p role="alert" className="notice error">
                {error}
              </p>
            )}
            <div className="form-actions">
              {step === 2 && (
                <button className="button secondary" type="button" disabled={pending} onClick={() => goTo(1)}>
                  <ArrowLeft size={18} />
                  {bn ? 'ফিরে যান' : 'Back'}
                </button>
              )}
              <SubmitButton pending={pending}>
                {step === 1 ? (bn ? 'পরের ধাপ' : 'Continue') : bn ? 'নিবন্ধন করুন' : 'Create account'}
                <ArrowRight size={18} />
              </SubmitButton>
            </div>
          </form>
        )}
        {step === 3 && (
          <>
            <p className="email-summary">{email}</p>
            <Resend email={email} wait />
            <button className="text-link" onClick={() => goTo(2)}>
              {bn ? 'ইমেইল বদলান' : 'Use a different email'}
            </button>
          </>
        )}
        <p className="account-foot">
          {step < 3 && (bn ? 'আগেই নিবন্ধন করেছেন? ' : 'Already a donor? ')}
          <Link prefetch={false} className="text-link" href="/login">
            {bn ? 'লগ ইন করুন' : 'Log in'}
          </Link>
        </p>
      </div>
    </div>
  )
}
