'use client'

import { Sun, Moon } from 'lucide-react'
import { useLanguage } from './Language'

export default function ThemeToggle() {
  const { bn } = useLanguage()
  function toggle() {
    const dark = document.documentElement.classList.toggle('dark')
    document.cookie = 'theme=' + (dark ? 'dark' : 'light') + '; path=/; max-age=31536000; SameSite=Lax'
  }
  return (
    <button type="button" className="theme-toggle" onClick={toggle}>
      <span>
        <Moon size={17} />
        {bn ? 'ডার্ক মোড' : 'Dark mode'}
      </span>
      <span>
        <Sun size={17} />
        {bn ? 'লাইট মোড' : 'Light mode'}
      </span>
    </button>
  )
}
