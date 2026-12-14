'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useLanguage } from './Language'
import { authError, offlineMessage } from './AccountFields'

export default function Resend({ email, wait = false }: { email: string; wait?: boolean }) {
  const { bn } = useLanguage()
  const [seconds, setSeconds] = useState(wait ? 60 : 0)
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  useEffect(() => {
    if (!seconds) return
    const timer = setTimeout(() => setSeconds(s => s - 1), 1000)
    return () => clearTimeout(timer)
  }, [seconds])

  async function resend() {
    setPending(true)
    try {
      const { error } = await createClient().auth.resend({
        type: 'signup',
        email,
        options: { emailRedirectTo: window.location.origin + '/login' },
      })
      if (error) setMessage(authError(error.code, bn))
      else {
        setMessage(bn ? 'আবার লিংক পাঠানো হয়েছে।' : 'Confirmation link sent again.')
        setSeconds(60)
      }
    } catch {
      setMessage(offlineMessage(bn))
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="stack">
      <button className="button secondary" type="button" onClick={resend} disabled={pending || seconds > 0}>
        {bn ? 'আবার ইমেইল পাঠান' : 'Resend confirmation email'}
        {seconds > 0 && ' (' + seconds + 's)'}
      </button>
      {message && <p role="status">{message}</p>}
    </div>
  )
}
