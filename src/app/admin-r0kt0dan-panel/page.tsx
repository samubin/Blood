'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { KeyRound, LogOut, RefreshCw, Shield, Trash2 } from 'lucide-react'
import { formatDate, getCooldownStatus } from '@/utils/donationUtils'
import { useLanguage } from '@/components/Language'
import { offlineMessage, PasswordField, SubmitButton } from '@/components/AccountFields'
import ConfirmationModal from '@/components/ConfirmationModal'
import type { Profile } from '@/components/DashboardForm'

type Entry = Pick<
  Profile,
  | 'id'
  | 'full_name'
  | 'phone'
  | 'blood_group'
  | 'district'
  | 'upazila'
  | 'is_available'
  | 'gender'
  | 'last_donation_date'
> & { confirmed: boolean }
const pageSize = 20
function digits(text: string) {
  return text.replace(/[০-৯]/g, c => String('০১২৩৪৫৬৭৮৯'.indexOf(c)))
}

type Action = { type: 'delete-user' | 'update-password'; profile: Entry }

export default function AdminPanelPage() {
  const { bn } = useLanguage()
  const [configured, setConfigured] = useState(true)
  const [signedIn, setSignedIn] = useState<boolean | null>(null)
  const [profiles, setProfiles] = useState<Entry[]>([])
  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [refresh, setRefresh] = useState(0)
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(false)
  const [action, setAction] = useState<Action | null>(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/admin/verify', { signal: controller.signal, cache: 'no-store' })
      .then(r => {
        if (r.status === 503 && !controller.signal.aborted) setConfigured(false)
        return r.json()
      })
      .then(result => setSignedIn(!!result.signedIn))
      .catch(() => {
        if (!controller.signal.aborted) setSignedIn(false)
      })
    return () => controller.abort()
  }, [])

  function clearSession() {
    setSignedIn(false)
    setProfiles([])
    setAction(null)
    setSearch('')
    setPage(0)
    setTotal(0)
    setMessage('')
    setError('')
  }

  useEffect(() => {
    if (!signedIn) return
    const controller = new AbortController()
    const timer = setTimeout(
      async () => {
        setLoading(true)
        setError('')
        try {
          const response = await fetch('/api/admin/profiles', {
            method: 'POST',
            signal: controller.signal,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ page: page + 1, search: digits(search.trim()) }),
          })
          if (controller.signal.aborted) return
          if (response.status === 401) {
            clearSession()
            return
          }
          if (!response.ok) throw new Error()
          const result = await response.json()
          if (controller.signal.aborted) return
          if (!result.profiles.length && page > 0) {
            setPage(0)
            return
          }
          setProfiles(result.profiles)
          setTotal(result.total)
        } catch {
          if (!controller.signal.aborted) {
            setError(offlineMessage(bn))
            setProfiles([])
            setTotal(0)
          }
        } finally {
          if (!controller.signal.aborted) setLoading(false)
        }
      },
      search ? 240 : 0,
    )
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [signedIn, search, page, refresh, bn])

  async function load(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/admin/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: new FormData(form).get('key') }),
      })
      if (response.ok) {
        form.reset()
        setSignedIn(true)
        return
      }
      setError(
        response.status === 401
          ? bn
            ? 'ভুল অ্যাডমিন পাসওয়ার্ড।'
            : 'Incorrect admin password.'
          : response.status === 429
            ? bn
              ? 'এক মিনিট পরে চেষ্টা করুন।'
              : 'Please try again in one minute.'
            : response.status === 503
              ? bn
                ? 'সার্ভারে অ্যাডমিন সেটিংস অসম্পূর্ণ।'
                : 'Admin access has not been configured on this server.'
              : offlineMessage(bn),
      )
    } catch {
      setError(offlineMessage(bn))
    } finally {
      setBusy(false)
    }
  }

  async function logout() {
    setBusy(true)
    try {
      const response = await fetch('/api/admin/verify', { method: 'DELETE' })
      if (!response.ok) throw new Error()
      clearSession()
    } catch {
      setError(offlineMessage(bn))
    } finally {
      setBusy(false)
    }
  }

  async function execute(form: FormData) {
    if (!action) return
    if (action.type === 'update-password' && form.get('password') !== form.get('confirmation')) {
      setError(bn ? 'পাসওয়ার্ড দুটি মিলছে না।' : 'The passwords do not match.')
      return
    }
    setBusy(true)
    setMessage('')
    setError('')
    try {
      const response = await fetch('/api/admin/' + action.type, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: action.profile.id, newPassword: form.get('password') }),
      })
      if (!response.ok) {
        if (response.status === 401) {
          clearSession()
          return
        }
        setError(
          response.status === 422
            ? bn
              ? 'অন্য পাসওয়ার্ড দিন।'
              : 'Choose a different password.'
            : offlineMessage(bn),
        )
        return
      }
      if (action.type === 'delete-user') {
        setRefresh(n => n + 1)
        setPage(0)
        setMessage(bn ? 'অ্যাকাউন্ট মোছা হয়েছে।' : 'Account removed.')
      } else {
        setMessage(bn ? 'পাসওয়ার্ড বদলানো হয়েছে।' : 'Password updated.')
      }
      setAction(null)
    } catch {
      setError(offlineMessage(bn))
    } finally {
      setBusy(false)
    }
  }

  if (signedIn === null)
    return (
      <div className="pending" role="status">
        {bn ? 'যাচাই হচ্ছে…' : 'Checking session…'}
      </div>
    )
  if (!signedIn)
    return (
      <div className="account-page">
        <form className="panel account-card stack" onSubmit={load}>
          <div className="account-heading">
            <Shield size={34} />
            <h1>{bn ? 'অ্যাডমিন লগইন' : 'Admin login'}</h1>
          </div>
          {!configured && (
            <p className="notice error" role="alert">
              {bn ? 'অ্যাডমিনের জন্য সার্ভার সেটিংস প্রয়োজন।' : 'Admin access is not configured on this server.'}
            </p>
          )}
          {configured && (
            <PasswordField current name="key" label={bn ? 'অ্যাডমিন পাসওয়ার্ড' : 'Admin password'} />
          )}
          {error && (
            <p className="notice error" role="alert">
              {error}
            </p>
          )}
          {configured && <SubmitButton pending={busy}>{bn ? 'লগ ইন' : 'Log in'}</SubmitButton>}
        </form>
      </div>
    )

  const deleting = action?.type === 'delete-user'
  const remove = bn ? 'অ্যাকাউন্ট মুছুন' : 'Delete account'
  const reset = bn ? 'পাসওয়ার্ড বদলান' : 'Change password'

  return (
    <div className="dashboard-page">
      <div className="wrap stack">
        <div className="spread">
          <h1>
            {bn ? 'রক্তদাতা' : 'Donor directory'} ({total})
          </h1>
          <div className="actions">
            <button
              className="button secondary"
              disabled={busy}
              onClick={() => {
                setRefresh(n => n + 1)
                setMessage('')
              }}
            >
              <RefreshCw size={17} />
              {bn ? 'হালনাগাদ' : 'Refresh'}
            </button>
            <button className="button secondary" disabled={busy} onClick={logout}>
              <LogOut size={17} />
              {bn ? 'লগ আউট' : 'Log out'}
            </button>
          </div>
        </div>
        <input
          className="control"
          type="search"
          maxLength={100}
          aria-label={bn ? 'খুঁজুন' : 'Search donors'}
          placeholder={bn ? 'নাম, ফোন, গ্রুপ বা এলাকা' : 'Search name, phone, blood group or location'}
          value={search}
          onChange={e => {
            setSearch(e.target.value)
            setProfiles([])
            setLoading(true)
            setPage(0)
          }}
        />
        {error && !action && (
          <p className="notice error" role="alert">
            {error}
          </p>
        )}
        {message && (
          <p className="notice" role="status">
            {message}
          </p>
        )}
        <ul className="panel dashboard-card admin-list" aria-busy={loading}>
          {loading && <li role="status">{bn ? 'খোঁজা হচ্ছে…' : 'Loading…'}</li>}
          {!total && !loading && !error && <li>{bn ? 'কাউকে পাওয়া যায়নি' : 'No donors found'}</li>}
          {profiles.map(p => {
            const available =
              p.confirmed && p.is_available && getCooldownStatus(p.last_donation_date, p.gender).isEligible
            return (
              <li key={p.id} className="history-row spread">
                <div className="donor-main">
                  <strong className="blood-badge">{p.blood_group}</strong>
                  <div>
                    <h3>{p.full_name}</h3>
                    <p>{[p.phone, p.upazila, p.district].filter(Boolean).join(' · ')}</p>
                  </div>
                </div>
                <div>
                  <span className={available ? 'available' : ''}>
                    {!p.confirmed
                      ? bn
                        ? 'ইমেইল অনিশ্চিত'
                        : 'Email unconfirmed'
                      : available
                        ? bn
                          ? 'সক্রিয়'
                          : 'Available'
                        : bn
                          ? 'নিষ্ক্রিয়'
                          : 'Unavailable'}
                  </span>
                  <p>
                    {bn ? 'সর্বশেষ রক্তদান' : 'Last donation'} ·{' '}
                    {p.last_donation_date ? formatDate(p.last_donation_date, bn) : '—'}
                  </p>
                </div>
                <div className="actions">
                  <button
                    className="icon-button"
                    aria-label={reset + ' · ' + p.full_name}
                    title={reset}
                    onClick={() => {
                      setError('')
                      setAction({ type: 'update-password', profile: p })
                    }}
                  >
                    <KeyRound size={19} />
                  </button>
                  <button
                    className="icon-button"
                    aria-label={remove + ' · ' + p.full_name}
                    title={remove}
                    onClick={() => {
                      setError('')
                      setAction({ type: 'delete-user', profile: p })
                    }}
                  >
                    <Trash2 size={19} />
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
        {total > pageSize && (
          <div className="pagination">
            <button className="button secondary" disabled={!page} onClick={() => setPage(page - 1)}>
              {bn ? 'আগের' : 'Previous'}
            </button>
            {page + 1} / {Math.ceil(total / pageSize)}
            <button
              className="button secondary"
              disabled={(page + 1) * pageSize >= total}
              onClick={() => setPage(page + 1)}
            >
              {bn ? 'পরের' : 'Next'}
            </button>
          </div>
        )}
      </div>
      {action && (
        <ConfirmationModal
          title={deleting ? remove : reset}
          busy={busy}
          onClose={() => {
            setAction(null)
            setError('')
          }}
          confirm={deleting ? (bn ? 'মুছুন' : 'Delete') : bn ? 'সংরক্ষণ' : 'Save'}
          onConfirm={execute}
        >
          <strong>
            {action.profile.full_name} · {action.profile.phone}
          </strong>
          {deleting ? (
            <p>
              {bn
                ? 'অ্যাকাউন্ট ও রক্তদানের সব তথ্য স্থায়ীভাবে মুছে যাবে।'
                : 'This permanently removes the account, profile and donation history.'}
            </p>
          ) : (
            <>
              <PasswordField />
              <PasswordField confirm />
            </>
          )}
          {error && (
            <p className="notice error" role="alert">
              {error}
            </p>
          )}
        </ConfirmationModal>
      )}
    </div>
  )
}
