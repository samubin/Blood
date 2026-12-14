'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { useLanguage } from './Language'
import { SubmitButton } from './AccountFields'

type Props = {
  title: string
  children: ReactNode
  confirm: string
  busy: boolean
  onClose: () => void
  onConfirm: (data: FormData) => void
}

export default function ConfirmationModal({ title, children, confirm, busy, onClose, onConfirm }: Props) {
  const { bn } = useLanguage()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      className="resource"
      ref={ref}
      aria-labelledby="confirm-title"
      onCancel={e => {
        e.preventDefault()
        if (!busy) onClose()
      }}
    >
      <div>
        <form
          className="stack"
          onSubmit={e => {
            e.preventDefault()
            onConfirm(new FormData(e.currentTarget))
          }}
        >
          <h2 id="confirm-title">{title}</h2>
          {children}
          <div className="form-actions">
            <button type="button" className="button secondary" disabled={busy} onClick={onClose}>
              {bn ? 'বাতিল' : 'Cancel'}
            </button>
            <SubmitButton pending={busy}>{confirm}</SubmitButton>
          </div>
        </form>
      </div>
    </dialog>
  )
}
