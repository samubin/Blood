'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { getCooldownStatus } from '@/utils/donationUtils'
import {
  Calendar,
  Plus,
  Trash2,
  Loader2,
  Hospital,
  History,
  CheckCircle2,
  AlertCircle,
  X,
  HeartHandshake,
} from 'lucide-react'

export interface DonationRecord {
  id: string
  donation_date: string
  note: string | null
  created_at?: string
}

interface DonationHistorySectionProps {
  userId: string
  gender: string
  initialHistory: DonationRecord[]
  onHistoryChange: (updatedHistory: DonationRecord[]) => void
}

const inputClass =
  'block w-full h-11 rounded-2xl border border-zinc-200/90 bg-white px-3.5 text-xs font-semibold text-zinc-900 focus:border-red-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-red-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:focus:border-red-500 dark:focus:ring-red-900/30 transition-all placeholder:text-zinc-400'

export default function DonationHistorySection({
  userId,
  gender,
  initialHistory,
  onHistoryChange,
}: DonationHistorySectionProps) {
  const supabase = createClient()
  const [history, setHistory] = useState<DonationRecord[]>(initialHistory)
  const [newDate, setNewDate] = useState('')
  const [newNote, setNewNote] = useState('')
  const [adding, setAdding] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // Confirmation modal states
  const [showAddConfirm, setShowAddConfirm] = useState(false)
  const [recordToDelete, setRecordToDelete] = useState<DonationRecord | null>(null)

  const todayStr = new Date().toISOString().split('T')[0]

  const handleOpenAddConfirm = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newDate) return
    setShowAddConfirm(true)
  }

  const executeAddDonation = async () => {
    setShowAddConfirm(false)
    setAdding(true)
    setMsg(null)

    try {
      const { data, error } = await supabase
        .from('donation_history')
        .insert({
          user_id: userId,
          donation_date: newDate,
          note: newNote.trim() || null,
        })
        .select('*')
        .single()

      if (error) throw error

      const updated = [data, ...history].sort(
        (a, b) => new Date(b.donation_date).getTime() - new Date(a.donation_date).getTime()
      )

      // Automatically sync latest donation date & availability status in profiles table
      const latestDate = updated[0]?.donation_date || null
      const status = getCooldownStatus(latestDate, gender)

      await supabase
        .from('profiles')
        .update({
          last_donation_date: latestDate,
          is_available: status.isEligible,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId)

      setHistory(updated)
      onHistoryChange(updated)
      setNewDate('')
      setNewNote('')
      setMsg({ type: 'success', text: 'New blood donation logged successfully! Thank you for saving a life.' })
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message || 'Failed to save donation record.' })
    } finally {
      setAdding(false)
    }
  }

  const executeDeleteDonation = async () => {
    if (!recordToDelete) return
    const id = recordToDelete.id
    setRecordToDelete(null)
    setDeletingId(id)
    setMsg(null)

    try {
      const { error } = await supabase.from('donation_history').delete().eq('id', id)
      if (error) throw error

      const updated = history.filter((item) => item.id !== id)

      // Update profiles last_donation_date to next latest if deleted item was latest
      const latestDate = updated[0]?.donation_date || null
      const status = getCooldownStatus(latestDate, gender)

      await supabase
        .from('profiles')
        .update({
          last_donation_date: latestDate,
          is_available: status.isEligible,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId)

      setHistory(updated)
      onHistoryChange(updated)
      setMsg({ type: 'success', text: 'Donation record removed.' })
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message || 'Failed to remove record.' })
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="rounded-3xl border border-zinc-200/80 bg-white/90 dark:border-zinc-800 dark:bg-zinc-900/90 backdrop-blur-xl shadow-sm p-4 sm:p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400">
            <History className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-xs sm:text-sm font-black text-zinc-900 dark:text-white">
              Donation History Log
            </h3>
            <p className="text-[11px] sm:text-xs text-zinc-500 dark:text-zinc-400">
              Track your blood donation timeline and hospital locations
            </p>
          </div>
        </div>
        <span className="rounded-full bg-red-100 dark:bg-red-950/50 px-3 py-0.5 text-xs font-black text-red-700 dark:text-red-400">
          {history.length} {history.length === 1 ? 'Record' : 'Records'}
        </span>
      </div>

      {msg && (
        <div
          className={`rounded-2xl border px-4 py-3 text-xs font-semibold flex items-center gap-2 ${
            msg.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-emerald-400'
              : 'border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/20 dark:text-red-400'
          }`}
        >
          {msg.type === 'success' && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />}
          {msg.type === 'error' && <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />}
          <span>{msg.text}</span>
        </div>
      )}

      {/* Add New Record Form */}
      <form onSubmit={handleOpenAddConfirm} className="rounded-2xl border border-zinc-200/80 bg-zinc-50/80 dark:border-zinc-800 dark:bg-zinc-800/40 p-4 space-y-3">
        <p className="text-xs font-black uppercase tracking-wider text-red-600 dark:text-red-400 flex items-center gap-1.5 border-b border-zinc-200/60 dark:border-zinc-700/50 pb-2">
          <Plus className="h-3.5 w-3.5" /> Log a New Donation
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
              Donation Date *
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400 pointer-events-none" />
              <input
                type="date"
                required
                max={todayStr}
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className={`${inputClass} pl-9`}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
              Hospital / Patient Note (Optional)
            </label>
            <div className="relative">
              <Hospital className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400 pointer-events-none" />
              <input
                type="text"
                placeholder="e.g. Dhaka Medical College"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                className={`${inputClass} pl-9`}
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={adding || !newDate}
          className="flex h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 px-5 text-xs font-extrabold text-white shadow-md shadow-red-500/20 hover:from-red-700 hover:to-rose-700 disabled:opacity-50 transition-all cursor-pointer"
        >
          {adding ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Plus className="h-3.5 w-3.5" />
          )}
          <span>Save Donation Record</span>
        </button>
      </form>

      {/* History List Timeline */}
      {history.length === 0 ? (
        <div className="py-8 px-4 text-center text-xs sm:text-sm font-medium text-zinc-500 dark:text-zinc-400 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl bg-zinc-50/50 dark:bg-zinc-800/20">
          No platform donations logged yet.<br />
          <span className="text-xs mt-1 block opacity-70">
            Use the form above to record every time you give blood.
          </span>
        </div>
      ) : (
        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {history.map((record) => {
            const formattedDate = new Date(record.donation_date).toLocaleDateString('en-US', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })

            return (
              <div
                key={record.id}
                className="flex items-center justify-between rounded-2xl border border-zinc-200/70 bg-white dark:border-zinc-800 dark:bg-zinc-800/80 p-3.5 shadow-2xs hover:border-red-200 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/30">
                    <HeartHandshake className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs sm:text-sm font-extrabold text-zinc-900 dark:text-white">
                      {formattedDate}
                    </div>
                    {record.note ? (
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 truncate max-w-[170px] sm:max-w-sm">
                        {record.note}
                      </div>
                    ) : (
                      <div className="text-[11px] text-zinc-400 italic">No notes added</div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={deletingId === record.id}
                  onClick={() => setRecordToDelete(record)}
                  title="Remove log"
                  className="rounded-xl p-2 text-zinc-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400 transition-colors cursor-pointer"
                >
                  {deletingId === record.id ? (
                    <Loader2 className="h-4 w-4 animate-spin text-red-600" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                </button>
              </div>
            )
          })}
        </div>
      )}

      {/* Confirmation Modal: Add */}
      {showAddConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in">
          <div className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <h3 className="text-base font-black text-zinc-900 dark:text-white flex items-center gap-2">
                <Calendar className="h-5 w-5 text-red-600" />
                Confirm Blood Donation
              </h3>
              <button
                type="button"
                onClick={() => setShowAddConfirm(false)}
                className="rounded-full p-1 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300">
              Confirm recording a blood donation on{' '}
              <strong className="text-red-600 dark:text-red-400 font-extrabold">{newDate}</strong>
              {newNote ? ` at "${newNote}"` : ''}?
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowAddConfirm(false)}
                className="rounded-xl px-4 py-2.5 text-xs font-bold text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800 transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeAddDonation}
                className="rounded-xl bg-gradient-to-r from-red-600 to-rose-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-md hover:from-red-700 transition-all cursor-pointer"
              >
                Confirm &amp; Log
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal: Delete */}
      {recordToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in">
          <div className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <h3 className="text-base font-black text-zinc-900 dark:text-white flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-red-600" />
                Remove Donation Record
              </h3>
              <button
                type="button"
                onClick={() => setRecordToDelete(null)}
                className="rounded-full p-1 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300">
              Are you sure you want to delete the record for{' '}
              <strong className="text-red-600 dark:text-red-400 font-extrabold">
                {recordToDelete.donation_date}
              </strong>
              ?
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setRecordToDelete(null)}
                className="rounded-xl px-4 py-2.5 text-xs font-bold text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800 transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeDeleteDonation}
                className="rounded-xl bg-red-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-md hover:bg-red-700 transition-all cursor-pointer"
              >
                Delete Log
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
