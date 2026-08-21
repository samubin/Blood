'use client'

import { useState, useEffect } from 'react'
import { Sun, Moon, Laptop } from 'lucide-react'

type ThemeMode = 'system' | 'light' | 'dark'

export default function ThemeToggle() {
  const [theme, setTheme] = useState<ThemeMode>('system')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const stored = (localStorage.getItem('theme') as ThemeMode) || 'system'
    setTheme(stored)
    applyTheme(stored)

    // Listen for OS system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleSystemChange = () => {
      const currentStored = localStorage.getItem('theme') as ThemeMode
      if (!currentStored || currentStored === 'system') {
        applyTheme('system')
      }
    }

    mediaQuery.addEventListener('change', handleSystemChange)
    return () => mediaQuery.removeEventListener('change', handleSystemChange)
  }, [])

  const applyTheme = (mode: ThemeMode) => {
    const isDark =
      mode === 'dark' ||
      (mode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)

    if (isDark) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }

  const cycleTheme = () => {
    let next: ThemeMode = 'light'
    if (theme === 'system') next = 'dark'
    else if (theme === 'dark') next = 'light'
    else if (theme === 'light') next = 'system'

    setTheme(next)
    if (next === 'system') {
      localStorage.removeItem('theme')
    } else {
      localStorage.setItem('theme', next)
    }
    applyTheme(next)
  }

  if (!mounted) {
    return (
      <div className="h-9 w-9 rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900" />
    )
  }

  return (
    <button
      type="button"
      onClick={cycleTheme}
      className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-zinc-200/80 bg-white/90 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700/80 dark:bg-zinc-900/90 dark:text-zinc-300 dark:hover:bg-zinc-800 transition-all cursor-pointer shadow-2xs"
      title={`Current theme: ${theme} (click to switch)`}
      aria-label="Toggle light, dark, or system theme"
    >
      {theme === 'dark' ? (
        <Moon className="h-4 w-4 text-red-400 fill-red-400/20 animate-in" />
      ) : theme === 'light' ? (
        <Sun className="h-4 w-4 text-amber-500 fill-amber-500/20 animate-in" />
      ) : (
        <Laptop className="h-4 w-4 text-blue-500 animate-in" />
      )}
    </button>
  )
}
