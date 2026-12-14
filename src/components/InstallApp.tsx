'use client'

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Download, Share, EllipsisVertical, X } from 'lucide-react'
import { useLanguage } from './Language'

interface InstallEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const InstallContext = createContext<{ installed: boolean; install: () => void }>({
  installed: false,
  install: () => {},
})

export function InstallProvider({ children }: { children: ReactNode }) {
  const { bn } = useLanguage()
  const dialog = useRef<HTMLDialogElement>(null)
  const prompt = useRef<InstallEvent | null>(null)
  const [installed, setInstalled] = useState(false)
  const [apple, setApple] = useState(false)

  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)')
    const ios = navigator as Navigator & { standalone?: boolean }
    const sync = () => setInstalled(standalone.matches || !!ios.standalone)
    const capture = (event: Event) => {
      event.preventDefault()
      prompt.current = event as InstallEvent
    }
    const finish = () => {
      setInstalled(true)
      prompt.current = null
      dialog.current?.close()
    }
    sync()
    standalone.addEventListener('change', sync)
    window.addEventListener('beforeinstallprompt', capture)
    window.addEventListener('appinstalled', finish)
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator && window.isSecureContext) {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
        /* Installation help still works. */
      })
    }
    return () => {
      standalone.removeEventListener('change', sync)
      window.removeEventListener('beforeinstallprompt', capture)
      window.removeEventListener('appinstalled', finish)
    }
  }, [])

  async function install() {
    const event = prompt.current
    if (event) {
      prompt.current = null
      try {
        await event.prompt()
        const choice = await event.userChoice
        if (choice.outcome === 'accepted') setInstalled(true)
        return
      } catch {
        /* Fall through to browser instructions. */
      }
    }
    setApple(
      /iPhone|iPad|iPod/.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
    )
    dialog.current?.showModal()
  }

  return (
    <InstallContext.Provider value={{ installed, install }}>
      {children}
      <dialog
        ref={dialog}
        className="resource"
        aria-labelledby="install-title"
        onClick={e => {
          if (e.target === dialog.current) dialog.current.close()
        }}
      >
        <div className="stack">
          <div className="spread">
            <h2 id="install-title">{bn ? 'অ্যাপ ইনস্টল করুন' : 'Install Roktodan'}</h2>
            <button
              className="icon-button"
              aria-label={bn ? 'বন্ধ করুন' : 'Close'}
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
          </div>
          {apple ? (
            <>
              <p>
                <Share size={18} className="inline" />{' '}
                {bn ? 'Safari-তে এই সাইট খুলে Share চাপুন।' : 'Open this page in Safari and tap Share.'}
              </p>
              <p>
                {bn
                  ? 'Add to Home Screen বেছে নিন। Open as Web App দেখা গেলে চালু করে Add চাপুন।'
                  : 'Choose Add to Home Screen. If shown, turn on Open as Web App, then tap Add.'}
              </p>
            </>
          ) : (
            <>
              <p>
                <EllipsisVertical size={18} className="inline" />{' '}
                {bn ? 'Chrome বা Edge-এর মেনু খুলুন।' : 'Open the Chrome or Edge menu.'}
              </p>
              <p>
                {bn
                  ? 'Install app বা Add to Home screen বেছে নিয়ে Install চাপুন।'
                  : 'Choose Install app or Add to Home screen, then select Install.'}
              </p>
              <small>
                {bn
                  ? 'অপশন না থাকলে ফোনের মূল ব্রাউজারে সাইটটি খুলুন।'
                  : 'If the option is missing, try opening this site in your phone’s main browser.'}
              </small>
            </>
          )}
        </div>
      </dialog>
    </InstallContext.Provider>
  )
}

export function InstallButton() {
  const { installed, install } = useContext(InstallContext)
  const { bn } = useLanguage()
  if (installed) return null
  return (
    <button type="button" onClick={install} className="install-app">
      <Download size={20} />
      {bn ? 'ইনস্টল' : 'Install app'}
    </button>
  )
}
