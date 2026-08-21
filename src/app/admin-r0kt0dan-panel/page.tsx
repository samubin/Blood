'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { getCooldownStatus } from '@/utils/donationUtils'
import {
  Shield,
  Lock,
  Eye,
  EyeOff,
  Trash2,
  Loader2,
  Users,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  X,
  User,
  Phone,
  MapPin,
  Droplets,
  Calendar,
  Key,
  ShieldCheck,
} from 'lucide-react'

interface Profile {
  id: string
  full_name: string
  blood_group: string
  phone: string
  division: string
  district: string
  upazila: string
  gender: string
  is_available: boolean
  last_donation_date: string | null
  initial_donation_count: number
  created_at: string
}

interface DeleteConfirm {
  profile: Profile
}

export default function AdminPanelPage() {
  const supabase = createClient()

  // Auth gate
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [authenticated, setAuthenticated] = useState(false)
  const [authError, setAuthError] = useState('')
  const [authLoading, setAuthLoading] = useState(false)

  // Data
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  // Deletion
  const [deleteConfirm, setDeleteConfirm] = useState<DeleteConfirm | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  // Search
  const [search, setSearch] = useState('')

  // Password Reset
  const [passwordResetProfile, setPasswordResetProfile] = useState<Profile | null>(null)
  const [newPassword, setNewPassword] = useState('')
  const [resettingPassword, setResettingPassword] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthLoading(true)
    setAuthError('')

    try {
      const res = await fetch('/api/admin/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-secret': password,
        },
      })
      if (res.ok) {
        setAuthenticated(true)
        loadProfiles()
      } else {
        setAuthError('Incorrect admin access key.')
      }
    } catch {
      setAuthError('Could not connect to server. Please try again.')
    } finally {
      setAuthLoading(false)
    }
  }

  const loadProfiles = async () => {
    setLoading(true)
    setErrorMsg('')
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setProfiles(data || [])
    } catch (err: any) {
      setErrorMsg('Failed to load profiles: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteConfirmed = async () => {
    if (!deleteConfirm) return
    const profile = deleteConfirm.profile
    setDeleteConfirm(null)
    setDeletingId(profile.id)
    setErrorMsg('')
    setSuccessMsg('')

    try {
      const res = await fetch('/api/admin/delete-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-secret': password,
        },
        body: JSON.stringify({ userId: profile.id }),
      })

      const result = await res.json()

      if (!res.ok) {
        throw new Error(result.error || 'Delete failed')
      }

      setProfiles((prev) => prev.filter((p) => p.id !== profile.id))
      setSuccessMsg(`"${profile.full_name}" has been removed permanently.`)
      setTimeout(() => setSuccessMsg(''), 4000)
    } catch (err: any) {
      setErrorMsg('Delete failed: ' + err.message)
    } finally {
      setDeletingId(null)
    }
  }

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!passwordResetProfile || newPassword.length < 6) return

    setResettingPassword(true)
    setErrorMsg('')
    setSuccessMsg('')

    try {
      const res = await fetch('/api/admin/update-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-secret': password,
        },
        body: JSON.stringify({ userId: passwordResetProfile.id, newPassword }),
      })

      const result = await res.json()

      if (!res.ok) {
        throw new Error(result.error || 'Password update failed')
      }

      setSuccessMsg(`Password for "${passwordResetProfile.full_name}" has been updated.`)
      setPasswordResetProfile(null)
      setNewPassword('')
      setTimeout(() => setSuccessMsg(''), 4000)
    } catch (err: any) {
      setErrorMsg('Password update failed: ' + err.message)
    } finally {
      setResettingPassword(false)
    }
  }

  const filtered = profiles.filter((p) => {
    const q = search.toLowerCase()
    return (
      !q ||
      p.full_name?.toLowerCase().includes(q) ||
      p.phone?.includes(q) ||
      p.blood_group?.toLowerCase().includes(q) ||
      p.district?.toLowerCase().includes(q) ||
      p.division?.toLowerCase().includes(q)
    )
  })

  // ── Login Gate ──
  if (!authenticated) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[85vh] px-4 py-16 bg-zinc-950 text-zinc-100">
        <div className="w-full max-w-sm rounded-3xl border border-zinc-800 bg-zinc-900/90 p-6 sm:p-8 shadow-2xl backdrop-blur-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-red-950/60 border border-red-900/40 text-red-500 mb-1">
              <Shield className="h-7 w-7" />
            </div>
            <h1 className="text-2xl font-black text-white">Admin Console</h1>
            <p className="text-xs text-zinc-400">Roktodan.online system governance</p>
          </div>

          {authError && (
            <div className="rounded-2xl border border-red-800 bg-red-950/40 px-4 py-3 text-xs font-semibold text-red-400 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                Admin Secret Key
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter secret key"
                  className="block w-full h-12 rounded-2xl border border-zinc-700 bg-zinc-800 px-4 pl-10 pr-12 text-sm font-semibold text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-900/40 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="flex w-full h-12 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-red-700 to-rose-700 hover:from-red-600 hover:to-rose-600 text-sm font-black text-white shadow-lg shadow-red-950/40 transition-all disabled:opacity-70 cursor-pointer active:scale-[0.98]"
            >
              {authLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Verifying…
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" /> Access Panel
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    )
  }

  // ── Dashboard ──
  return (
    <div className="flex-1 bg-zinc-950 text-zinc-100 min-h-screen pb-16">
      {/* Top bar */}
      <div className="border-b border-zinc-800 bg-zinc-900/90 backdrop-blur-xl sticky top-0 z-30">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-red-950/60 border border-red-900/40">
              <Shield className="h-5 w-5 text-red-500" />
            </div>
            <div>
              <h1 className="text-base font-black text-white">Admin Management Console</h1>
              <p className="text-xs text-zinc-500">
                {profiles.length} total registered donors
              </p>
            </div>
          </div>

          <button
            onClick={loadProfiles}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-800 px-3.5 py-2 text-xs font-bold text-zinc-200 hover:bg-zinc-700 transition-all cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh Data
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 space-y-5">
        {/* Alerts */}
        {errorMsg && (
          <div className="rounded-2xl border border-red-800 bg-red-950/40 px-4 py-3 text-xs font-semibold text-red-400 flex items-start gap-2.5">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span className="flex-1">{errorMsg}</span>
            <button onClick={() => setErrorMsg('')} className="cursor-pointer">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {successMsg && (
          <div className="rounded-2xl border border-emerald-800 bg-emerald-950/40 px-4 py-3 text-xs font-semibold text-emerald-400 flex items-start gap-2.5">
            <CheckCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span className="flex-1">{successMsg}</span>
            <button onClick={() => setSuccessMsg('')} className="cursor-pointer">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="rounded-3xl border border-zinc-800 bg-zinc-900/90 p-4 sm:p-5 flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-950/60 border border-blue-900/40 text-blue-400">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-black text-white">{profiles.length}</div>
              <div className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">Total Donors</div>
            </div>
          </div>

          <div className="rounded-3xl border border-zinc-800 bg-zinc-900/90 p-4 sm:p-5 flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-950/60 border border-emerald-900/40 text-emerald-400">
              <CheckCircle className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-black text-white">
                {profiles.filter((p) => p.is_available).length}
              </div>
              <div className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">Active Searchable</div>
            </div>
          </div>

          <div className="rounded-3xl border border-zinc-800 bg-zinc-900/90 p-4 sm:p-5 flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-red-950/60 border border-red-900/40 text-red-400">
              <Droplets className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-black text-white">
                {profiles.filter((p) => !p.is_available).length}
              </div>
              <div className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">Cooldown / Inactive</div>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <User className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search donors by name, phone, blood group, district, or division…"
            className="block w-full h-12 rounded-2xl border border-zinc-700 bg-zinc-900/90 px-4 pl-11 text-sm font-semibold text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-900/30 transition-all"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* User list */}
        {loading ? (
          <div className="flex items-center justify-center py-16 text-zinc-500 gap-3">
            <Loader2 className="h-5 w-5 animate-spin text-red-500" />
            <span>Loading donor accounts…</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center text-zinc-500 rounded-3xl border border-zinc-800 bg-zinc-900/50">
            <Users className="h-10 w-10 mb-3 opacity-30" />
            <p className="text-sm font-semibold">
              {search ? 'No donors match your search criteria.' : 'No donors registered yet.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs font-bold text-zinc-500">
              Showing {filtered.length} of {profiles.length} registered donors
            </p>

            <div className="grid grid-cols-1 gap-3">
              {filtered.map((profile) => {
                const cooldown = getCooldownStatus(profile.last_donation_date, profile.gender)
                const isDeleting = deletingId === profile.id
                const joinedDate = new Date(profile.created_at).toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })

                return (
                  <div
                    key={profile.id}
                    className={`rounded-3xl border border-zinc-800 bg-zinc-900/90 p-4 sm:p-5 transition-all ${
                      isDeleting ? 'opacity-40' : 'hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-3.5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-950/60 border border-red-900/40 text-red-400 font-black text-sm">
                          {profile.blood_group || '—'}
                        </div>

                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm sm:text-base font-black text-white truncate">
                              {profile.full_name || 'Anonymous Donor'}
                            </h3>
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-black border ${
                                profile.is_available && cooldown.isEligible
                                  ? 'bg-emerald-950/40 border-emerald-900/40 text-emerald-400'
                                  : 'bg-zinc-800 border-zinc-700 text-zinc-400'
                              }`}
                            >
                              {profile.is_available && cooldown.isEligible ? '● Active' : '● Inactive'}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-400">
                            <span className="flex items-center gap-1">
                              <Phone className="h-3.5 w-3.5 text-zinc-500" /> {profile.phone || 'No phone'}
                            </span>
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5 text-zinc-500" />{' '}
                              {[profile.upazila, profile.district, profile.division].filter(Boolean).join(', ') || 'BD'}
                            </span>
                            <span className="flex items-center gap-1 text-[11px] text-zinc-500">
                              <Calendar className="h-3 w-3" /> Joined {joinedDate}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        <button
                          type="button"
                          onClick={() => setPasswordResetProfile(profile)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-blue-900/40 bg-blue-950/30 px-3 py-2 text-xs font-bold text-blue-400 hover:bg-blue-900/40 transition-all cursor-pointer"
                        >
                          <Key className="h-3.5 w-3.5" />
                          <span>Reset Password</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeleteConfirm({ profile })}
                          disabled={isDeleting}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-red-900/40 bg-red-950/30 px-3 py-2 text-xs font-bold text-red-400 hover:bg-red-900/40 transition-all cursor-pointer disabled:opacity-50"
                        >
                          {isDeleting ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* Delete Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in">
          <div className="w-full max-w-md rounded-3xl border border-zinc-700 bg-zinc-900 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <Trash2 className="h-5 w-5 text-red-500" />
                Permanent Account Deletion
              </h3>
              <button
                onClick={() => setDeleteConfirm(null)}
                className="rounded-full p-1 text-zinc-400 hover:bg-zinc-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-zinc-300">
              Are you sure you want to permanently delete{' '}
              <strong className="text-red-400 font-bold">{deleteConfirm.profile.full_name}</strong>?
              This will remove their profile, authentication record, and all logged donations.
            </p>

            <div className="flex gap-2.5 pt-2">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 h-11 rounded-xl border border-zinc-700 bg-zinc-800 text-xs font-bold text-zinc-300 hover:bg-zinc-700 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirmed}
                className="flex-1 h-11 rounded-xl bg-red-700 hover:bg-red-600 text-xs font-bold text-white transition-all active:scale-[0.98]"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Password Reset Modal */}
      {passwordResetProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in">
          <div className="w-full max-w-md rounded-3xl border border-zinc-700 bg-zinc-900 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <Key className="h-5 w-5 text-blue-400" />
                Update User Password
              </h3>
              <button
                onClick={() => {
                  setPasswordResetProfile(null)
                  setNewPassword('')
                }}
                className="rounded-full p-1 text-zinc-400 hover:bg-zinc-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-xs text-zinc-400">
              Setting a new password for <strong className="text-white">{passwordResetProfile.full_name}</strong>
            </p>

            <form onSubmit={handlePasswordReset} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                  New Password (min 6 characters)
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="block w-full h-12 rounded-2xl border border-zinc-700 bg-zinc-800 px-4 pl-10 pr-12 text-sm font-semibold text-white placeholder:text-zinc-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-900/30 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setPasswordResetProfile(null)
                    setNewPassword('')
                  }}
                  className="flex-1 h-11 rounded-xl border border-zinc-700 bg-zinc-800 text-xs font-bold text-zinc-300 hover:bg-zinc-700 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resettingPassword || newPassword.length < 6}
                  className="flex-1 h-11 rounded-xl bg-blue-700 hover:bg-blue-600 text-xs font-bold text-white transition-all disabled:opacity-50"
                >
                  {resettingPassword ? 'Saving…' : 'Save Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
