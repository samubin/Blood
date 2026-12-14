'use client'

import { createContext, useContext, useState, type ReactNode } from 'react'

type Language = 'en' | 'bn'
const LanguageContext = createContext({ bn: false, toggle: () => {} })

export function LanguageProvider({ initial, children }: { initial: Language; children: ReactNode }) {
  const [language, setLanguage] = useState(initial)
  const bn = language === 'bn'
  function toggle() {
    const next = bn ? 'en' : 'bn'
    document.documentElement.lang = next
    document.cookie = 'language=' + next + '; path=/; max-age=31536000; SameSite=Lax'
    setLanguage(next)
  }
  return <LanguageContext.Provider value={{ bn, toggle }}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  return useContext(LanguageContext)
}
