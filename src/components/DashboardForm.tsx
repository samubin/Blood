'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { CalendarDays, History, UserRound } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { dhakaDate, formatDate, getCooldownStatus } from '@/utils/donationUtils'
import { useLanguage } from './Language'
import {
  offlineMessage,
  profileData,
  ProfileFields,
  SubmitButton,
  type PersonalDetails,
} from './AccountFields'
import DonationHistorySection, { type DonationRecord } from './DonationHistorySection'

export type Profile = Omit<PersonalDetails, 'last_donation_date'> & {
  id: string
  last_donation_date: string | null
  prior_donation_date: string | null
  is_available: boolean
  initial_donation_count: number
}

export function DashboardError() {
  const { bn } = useLanguage()
  const router = useRouter()
  return (
    <div className="account-page">
      <div className="panel account-card stack">
        <h1>{bn ? 'প্রোফাইল লোড করা যায়নি' : 'Could not load your profile'}</h1>
        <button className="button" onClick={() => router.refresh()}>
          {bn ? 'আবার চেষ্টা করুন' : 'Try again'}
        </button>
      </div>
    </div>
  )
}

type Props = { initialProfile: Profile; initialHistory: DonationRecord[]; email?: string }

export default function DashboardForm({ initialProfile, initialHistory, email }: Props) {
  const { bn } = useLanguage()
  const router = useRouter()
  const [profile, setProfile] = useState(initialProfile)
  const [history, setHistory] = useState(initialHistory)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const latest = history[0]?.donation_date
  const last = latest && latest > (profile.prior_donation_date ?? '') ? latest : profile.prior_donation_date
  const status = getCooldownStatus(last, profile.gender)
  const total = profile.initial_donation_count + history.length

  async function update(values: Partial<Profile>) {
    setSaving(true)
    setError('')
    setMessage('')
    try {
      const { data, error } = await createClient()
        .from('profiles')
        .update({ ...values, updated_at: new Date().toISOString() })
        .eq('id', profile.id)
        .select()
        .single()
      if (error || !data) throw error
      setProfile(data)
      setMessage(bn ? 'পরিবর্তন সংরক্ষিত হয়েছে।' : 'Changes saved.')
      router.refresh()
      return true
    } catch {
      setError(offlineMessage(bn))
      return false
    } finally {
      setSaving(false)
    }
  }

  function switchTab(next: boolean) {
    setEditing(next)
    setMessage('')
    setError('')
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard stack">
        <div className="donor-main">
          <strong className="blood-badge">{profile.blood_group}</strong>
          <div>
            <h1>{profile.full_name}</h1>
            <p>{email}</p>
          </div>
        </div>
        <section className="panel dashboard-card stack">
          <div className="spread">
            <div>
              <h2>{bn ? 'সার্চে আমার প্রোফাইল' : 'Show me in search'}</h2>
              <p>
                {!profile.is_available
                  ? bn
                    ? 'সার্চে আপনার নাম দেখানো হচ্ছে না।'
                    : 'Your profile is hidden from search results.'
                  : status.isEligible
                    ? bn
                      ? 'মানুষ আপনাকে খুঁজে ফোন করতে পারবে।'
                      : 'People can find and call you.'
                    : (bn ? 'বিরতি শেষে দেখা যাবে ' : 'Your listing resumes on ') +
                      formatDate(dhakaDate(status.daysRemaining), bn)}
              </p>
            </div>
            <button
              className="switch"
              role="switch"
              aria-label={bn ? 'প্রোফাইল দেখান' : 'Show me in search'}
              aria-checked={profile.is_available}
              disabled={saving}
              onClick={() => update({ is_available: !profile.is_available })}
            >
              <span />
            </button>
          </div>
          <hr />
          <div className="profile-stats">
            <div>
              <History size={20} />
              {bn ? 'মোট রক্তদান' : 'Total donations'}
              <strong>{total.toLocaleString(bn ? 'bn-BD' : 'en')}</strong>
            </div>
            <div>
              <CalendarDays size={20} />
              {bn ? 'সর্বশেষ রক্তদান' : 'Last donation'}
              <strong>{last ? formatDate(last, bn) : '—'}</strong>
            </div>
          </div>
        </section>
        <div className="tabs">
          <button aria-pressed={!editing} disabled={saving} onClick={() => switchTab(false)}>
            <History size={18} />
            {bn ? 'রক্তদানের তালিকা' : 'Donation history'}
          </button>
          <button aria-pressed={editing} disabled={saving} onClick={() => switchTab(true)}>
            <UserRound size={18} />
            {bn ? 'প্রোফাইল বদলান' : 'Edit profile'}
          </button>
        </div>
        {error && (
          <p className="notice error" role="alert">
            {error}
          </p>
        )}
        {message && (
          <p className="notice" role="status">
            {message}
          </p>
        )}
        {editing ? (
          <EditProfile profile={profile} latest={latest} update={update} saving={saving} />
        ) : (
          <DonationHistorySection
            userId={profile.id}
            history={history}
            saving={saving}
            onBusy={setSaving}
            onError={setError}
            onMessage={setMessage}
            onChange={next => {
              setHistory(next)
              router.refresh()
              setMessage(bn ? 'তালিকা হালনাগাদ হয়েছে।' : 'Donation history updated.')
            }}
          />
        )}
      </div>
    </div>
  )
}

function EditProfile({
  profile,
  latest,
  update,
  saving,
}: {
  profile: Profile
  latest?: string
  update: (values: Partial<Profile>) => Promise<boolean>
  saving: boolean
}) {
  const { bn } = useLanguage()
  const [value, setValue] = useState<PersonalDetails>({
    ...profile,
    last_donation_date: profile.prior_donation_date ?? '',
  })
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const details = profileData(value)
    if (!details.full_name || !details.phone) {
      setError(bn ? 'নাম ও সঠিক ফোন নম্বর দিন।' : 'Enter your name and a valid mobile number.')
      return
    }
    const count = Number(new FormData(event.currentTarget).get('count'))
    setError('')
    const { last_donation_date, ...fields } = details
    if (await update({ ...fields, prior_donation_date: last_donation_date, initial_donation_count: count })) {
      setValue({ ...value, full_name: details.full_name, phone: details.phone })
    }
  }

  return (
    <form className="panel dashboard-card stack" onSubmit={submit}>
      <fieldset className="stack" disabled={saving}>
        <ProfileFields value={value} onChange={setValue} latest={latest} />
        <label className="field">
          {bn ? 'তালিকার বাইরের রক্তদানের সংখ্যা' : 'Donations not in your history'}
          <input
            className="control"
            type="number"
            name="count"
            min={0}
            step={1}
            required
            defaultValue={profile.initial_donation_count}
          />
          <small>
            {bn
              ? 'তালিকায় থাকা রক্তদানগুলো আবার গুনবেন না।'
              : 'Only count earlier donations that you haven’t logged here.'}
          </small>
        </label>
      </fieldset>
      {error && (
        <p className="notice error" role="alert">
          {error}
        </p>
      )}
      <SubmitButton pending={saving}>{bn ? 'সংরক্ষণ করুন' : 'Save changes'}</SubmitButton>
    </form>
  )
}
