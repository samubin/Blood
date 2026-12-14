'use client'

import Link from 'next/link'
import Brand from './Brand'
import { InstallButton } from './InstallApp'
import ThemeToggle from './ThemeToggle'
import { useLanguage } from './Language'

export default function Footer() {
  const { bn } = useLanguage()
  return (
    <footer className="site-footer">
      <div className="wrap footer-row">
        <Brand />
        <Link prefetch={false} href="/#finder">
          {bn ? 'রক্তদাতা খুঁজুন' : 'Find donors'}
        </Link>
        <Link prefetch={false} href="/register">
          {bn ? 'রক্তদাতা হোন' : 'Become a donor'}
        </Link>
        <Link prefetch={false} href="/dashboard">
          {bn ? 'আমার প্রোফাইল' : 'My profile'}
        </Link>
        <InstallButton />
        <ThemeToggle />
        <small>© {new Date().getFullYear()} Roktodan.online</small>
      </div>
    </footer>
  )
}
