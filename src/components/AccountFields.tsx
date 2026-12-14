'use client'

import { useState } from 'react'
import { Eye, EyeOff, LoaderCircle } from 'lucide-react'
import { bloodGroups } from '@/utils/bangladeshData'
import { dhakaDate } from '@/utils/donationUtils'
import { emptyLocation } from '@/utils/locations'
import { useLanguage } from './Language'
import Locations from './Locations'

export const blankProfile = {
  full_name: '',
  blood_group: '',
  phone: '',
  gender: '',
  last_donation_date: '',
  ...emptyLocation,
}
export type PersonalDetails = typeof blankProfile

export function normalizedPhone(input: string) {
  const phone = input
    .replace(/[০-৯]/g, digit => String('০১২৩৪৫৬৭৮৯'.indexOf(digit)))
    .replace(/[\s()-]/g, '')
    .replace(/^\+?88/, '')
  return /^01[3-9]\d{8}$/.test(phone) ? phone : ''
}

export function profileData(details: PersonalDetails) {
  return {
    full_name: details.full_name.trim(),
    phone: normalizedPhone(details.phone),
    blood_group: details.blood_group,
    gender: details.gender,
    last_donation_date: details.last_donation_date || null,
    division: details.division,
    district: details.district,
    upazila: details.upazila,
  }
}

export function ProfileFields({
  value,
  onChange,
  latest,
}: {
  value: PersonalDetails
  onChange: (next: PersonalDetails) => void
  latest?: string
}) {
  const { bn } = useLanguage()
  const update = (key: keyof PersonalDetails, next: string) => onChange({ ...value, [key]: next })
  return (
    <>
      <div className="fields">
        <label className="field">
          {bn ? 'পুরো নাম' : 'Full name'}
          <input
            required
            autoComplete="name"
            name="full_name"
            className="control"
            maxLength={90}
            value={value.full_name}
            onChange={e => update('full_name', e.target.value)}
          />
        </label>
        <label className="field">
          {bn ? 'মোবাইল নম্বর' : 'Mobile number'}
          <input
            type="tel"
            autoComplete="tel"
            required
            placeholder="01XXX XXX XXX"
            name="phone"
            className="control"
            maxLength={22}
            value={value.phone}
            onChange={e => update('phone', e.target.value)}
          />
        </label>
        <label className="field">
          {bn ? 'রক্তের গ্রুপ' : 'Blood group'}
          <select
            required
            name="blood_group"
            className="control"
            value={value.blood_group}
            onChange={e => update('blood_group', e.target.value)}
          >
            <option value="">{bn ? 'বেছে নিন' : 'Select'}</option>
            {bloodGroups.map(g => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </label>
        <label className="field">
          {bn ? 'লিঙ্গ' : 'Gender'}
          <select
            required
            name="gender"
            className="control"
            value={value.gender}
            onChange={e => update('gender', e.target.value)}
          >
            <option value="">{bn ? 'বেছে নিন' : 'Select'}</option>
            <option value="male">{bn ? 'পুরুষ' : 'Male'}</option>
            <option value="female">{bn ? 'নারী' : 'Female'}</option>
          </select>
        </label>
      </div>
      <div className="fields three">
        <Locations required value={value} onChange={next => onChange({ ...value, ...next })} />
      </div>
      <label className="field">
        {latest
          ? bn
            ? 'তালিকার বাইরের সর্বশেষ রক্তদান'
            : 'Last donation outside your history'
          : bn
            ? 'সর্বশেষ রক্তদানের তারিখ'
            : 'Last donation date'}
        <input
          type="date"
          className="control"
          name="last_donation_date"
          max={dhakaDate()}
          value={value.last_donation_date}
          onChange={e => update('last_donation_date', e.target.value)}
        />
        <small>
          {latest
            ? bn
              ? 'তালিকায় থাকা তারিখ এখানে দেওয়ার দরকার নেই।'
              : 'Leave blank if all donations are already logged.'
            : bn
              ? 'আগে রক্ত না দিলে খালি রাখুন।'
              : 'Leave blank if you have never donated.'}
        </small>
      </label>
    </>
  )
}

export function PasswordField({
  confirm,
  current,
  label,
  name,
}: {
  confirm?: boolean
  current?: boolean
  label?: string
  name?: string
}) {
  const { bn } = useLanguage()
  const [visible, setVisible] = useState(false)
  const action = visible ? (bn ? 'পাসওয়ার্ড লুকান' : 'Hide password') : bn ? 'পাসওয়ার্ড দেখুন' : 'Show password'
  const id = name ?? (confirm ? 'confirmation' : 'password')
  return (
    <div className="field">
      <label htmlFor={id}>
        {label || (confirm ? (bn ? 'আবার পাসওয়ার্ড লিখুন' : 'Confirm password') : bn ? 'পাসওয়ার্ড' : 'Password')}
      </label>
      <span className="password-wrap">
        <input
          id={id}
          required
          className="control"
          type={visible ? 'text' : 'password'}
          name={id}
          autoComplete={current ? 'current-password' : 'new-password'}
          minLength={current ? 1 : 6}
          maxLength={current ? 512 : 128}
        />
        <button
          type="button"
          className="icon-button"
          aria-label={action}
          aria-pressed={visible}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </span>
      {!current && !confirm && <small>{bn ? 'অন্তত ৬টি অক্ষর দিন।' : 'Use at least 6 characters.'}</small>}
    </div>
  )
}

export function EmailField() {
  const { bn } = useLanguage()
  return (
    <label className="field">
      {bn ? 'ইমেইল' : 'Email address'}
      <input
        className="control"
        type="email"
        name="email"
        autoComplete="email"
        autoCapitalize="none"
        spellCheck={false}
        inputMode="email"
        required
      />
    </label>
  )
}

export function SubmitButton({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return (
    <button className="button" type="submit" disabled={pending} aria-busy={pending}>
      {pending && <LoaderCircle size={18} className="animate-spin" />}
      {children}
    </button>
  )
}

export function offlineMessage(bn: boolean) {
  return bn
    ? 'এই মুহূর্তে সংযোগ করা যাচ্ছে না। একটু পরে চেষ্টা করুন।'
    : 'The service is unavailable right now. Please try again later.'
}

export function authError(code: string | undefined, bn: boolean) {
  switch (code) {
    case 'invalid_credentials':
      return bn ? 'ইমেইল বা পাসওয়ার্ড সঠিক নয়।' : 'Check your email address and password.'
    case 'email_not_confirmed':
      return bn
        ? 'ইমেইলে পাঠানো লিংক থেকে অ্যাকাউন্ট নিশ্চিত করুন।'
        : 'Confirm your email using the link we sent before logging in.'
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return bn ? 'একটু অপেক্ষা করে আবার চেষ্টা করুন।' : 'Please wait a moment before trying again.'
    case 'same_password':
    case 'weak_password':
      return bn ? 'ভিন্ন ও শক্তিশালী পাসওয়ার্ড ব্যবহার করুন।' : 'Choose a different, stronger password.'
    case 'user_already_exists':
      return bn ? 'এই ইমেইল দিয়ে লগ ইন করুন।' : 'An account already exists. Try logging in.'
    default:
      return offlineMessage(bn)
  }
}
