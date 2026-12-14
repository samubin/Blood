'use client'

import { useState, type FormEvent } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { dhakaDate, formatDate } from '@/utils/donationUtils'
import ConfirmationModal from './ConfirmationModal'
import { useLanguage } from './Language'
import { SubmitButton, offlineMessage } from './AccountFields'

export type DonationRecord = { id: string; donation_date: string; note: string | null }

type Props = {
  userId: string
  history: DonationRecord[]
  saving: boolean
  onBusy: (busy: boolean) => void
  onError: (message: string) => void
  onMessage: (message: string) => void
  onChange: (next: DonationRecord[]) => void
}

export default function DonationHistorySection({
  userId,
  history,
  saving,
  onBusy,
  onError,
  onMessage,
  onChange,
}: Props) {
  const { bn } = useLanguage()
  const [remove, setRemove] = useState<DonationRecord | null>(null)
  const [open, setOpen] = useState(false)

  async function change(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault()
    onError('')
    onMessage('')
    onBusy(true)
    try {
      const table = createClient().from('donation_history')
      if (remove) {
        const { error } = await table.delete().eq('id', remove.id).eq('user_id', userId).select('id').single()
        if (error) throw error
        const next = history.filter(d => d.id !== remove.id)
        onChange(next)
      } else if (event) {
        const form = new FormData(event.currentTarget)
        const date = String(form.get('date'))
        if (history.some(d => d.donation_date === date)) {
          onError(bn ? 'এই তারিখটি আগেই যোগ করা হয়েছে।' : 'A donation is already logged on this date.')
          return
        }
        const { data, error } = await table
          .insert({
            user_id: userId,
            donation_date: date,
            note: String(form.get('note')).trim() || null,
          })
          .select('id,donation_date,note')
          .single()
        if (error?.code === '23505') {
          onError(bn ? 'এই তারিখটি আগেই যোগ করা হয়েছে।' : 'A donation is already logged on this date.')
          return
        }
        if (error) throw error
        const next = [data, ...history].sort((a, b) => b.donation_date.localeCompare(a.donation_date))
        onChange(next)
        setOpen(false)
      }
    } catch {
      onError(offlineMessage(bn))
    } finally {
      setRemove(null)
      onBusy(false)
    }
  }

  return (
    <section className="panel dashboard-card stack">
      <div className="spread">
        <h2>{bn ? 'রক্তদানের তালিকা' : 'Donation history'}</h2>
        <button
          className={'button' + (open ? ' secondary' : '')}
          disabled={saving}
          onClick={() => setOpen(!open)}
        >
          {!open && <Plus size={18} />}
          {open ? (bn ? 'বাতিল' : 'Cancel') : bn ? 'যোগ করুন' : 'Add donation'}
        </button>
      </div>
      {open && (
        <form className="stack" onSubmit={change}>
          <label className="field">
            {bn ? 'রক্তদানের তারিখ' : 'Donation date'}
            <input
              type="date"
              className="control"
              name="date"
              required
              defaultValue={dhakaDate()}
              max={dhakaDate()}
            />
          </label>
          <label className="field">
            {bn ? 'নোট (ঐচ্ছিক)' : 'Note (optional)'}
            <input className="control" name="note" maxLength={140} />
            <small>
              {bn
                ? 'এই নোট শুধু আপনি দেখতে পাবেন। রোগীর পরিচয় লিখবেন না।'
                : 'Only you can see this note. Leave out patient details.'}
            </small>
          </label>
          <SubmitButton pending={saving}>{bn ? 'সংরক্ষণ করুন' : 'Save donation'}</SubmitButton>
        </form>
      )}
      {!history.length && !open && (
        <p>{bn ? 'এখনও কোনো রক্তদান যোগ করা হয়নি।' : 'No donations logged yet.'}</p>
      )}
      <ul>
        {history.map(record => (
          <li key={record.id} className="spread history-row">
            <div>
              <strong>{formatDate(record.donation_date, bn)}</strong>
              {record.note && <p>{record.note}</p>}
            </div>
            <button
              disabled={saving}
              className="icon-button"
              onClick={() => setRemove(record)}
              aria-label={(bn ? 'মুছুন ' : 'Remove donation ') + record.donation_date}
            >
              <Trash2 size={18} />
            </button>
          </li>
        ))}
      </ul>
      {remove && (
        <ConfirmationModal
          title={bn ? 'রেকর্ড মুছবেন?' : 'Remove donation?'}
          busy={saving}
          onClose={() => setRemove(null)}
          onConfirm={() => change()}
          confirm={bn ? 'মুছুন' : 'Remove'}
        >
          <p>
            {formatDate(remove.donation_date, bn)} ·{' '}
            {bn ? 'মুছে দিলে ফেরানো যাবে না।' : 'This cannot be undone.'}
          </p>
        </ConfirmationModal>
      )}
    </section>
  )
}
