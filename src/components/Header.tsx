'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { Globe2, Heart, LogOut, Menu, UserRound, X, PhoneCall, Search, LogIn } from 'lucide-react'
import { configured } from '@/utils/supabase/config'
import { createClient } from '@/utils/supabase/client'
import { useLanguage } from './Language'
import Brand from './Brand'
import Resources from './Resources'
import { InstallButton } from './InstallApp'

export default function Header() {
  const { bn, toggle } = useLanguage()
  const router = useRouter()
  const pathname = usePathname()
  const [loggedIn, setLoggedIn] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [resource, setResource] = useState<'guide' | 'help' | null>(null)
  const [busy, setBusy] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!configured) return
    const loginLink =
      window.location.pathname === '/login' && new URLSearchParams(window.location.search).has('code')
    const { data } = createClient().auth.onAuthStateChange((event, session) => {
      setLoggedIn(Boolean(session?.user))
      if (event === 'PASSWORD_RECOVERY' && window.location.pathname !== '/reset-password') {
        router.replace('/reset-password')
      }
      if (
        session &&
        (event === 'SIGNED_IN' || event === 'INITIAL_SESSION') &&
        loginLink &&
        window.location.pathname === '/login'
      ) {
        router.replace('/dashboard')
      }
    })
    return () => data.subscription.unsubscribe()
  }, [router])

  async function signOut() {
    setBusy(true)
    try {
      const { error } = await createClient().auth.signOut({ scope: 'local' })
      if (error) throw error
      router.replace('/')
      router.refresh()
    } catch {
      window.alert(bn ? 'লগ আউট করা যায়নি। আবার চেষ্টা করুন।' : 'Could not log out. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const account = loggedIn ? (
    <button onClick={signOut} disabled={busy}>
      <LogOut size={16} />
      {bn ? 'লগ আউট' : 'Log out'}
    </button>
  ) : (
    <Link prefetch={false} href="/login">
      {bn ? 'লগ ইন' : 'Log in'}
    </Link>
  )

  return (
    <>
      <a className="skip" href="#main">
        {bn ? 'মূল অংশে যান' : 'Skip to content'}
      </a>
      <header
        className="site-header"
        onKeyDown={e => {
          if (e.key === 'Escape') {
            setMobile(false)
            menuButton.current?.focus()
          }
        }}
      >
        <div className="wrap topbar">
          <div onClick={() => setMobile(false)}>
            <Brand />
          </div>
          <nav
            id="navigation"
            className={'navigation' + (mobile ? ' open' : '')}
            onClick={() => setMobile(false)}
          >
            <Link prefetch={false} href="/#finder" aria-current={pathname === '/' ? 'page' : undefined}>
              {bn ? 'রক্তদাতা খুঁজুন' : 'Find donors'}
            </Link>
            <Link prefetch={false} href="/#how">
              {bn ? 'যেভাবে কাজ করে' : 'How it works'}
            </Link>
            <button onClick={() => setResource('guide')}>{bn ? 'রক্তদান নির্দেশিকা' : 'Blood guide'}</button>
            <button onClick={() => setResource('help')}>{bn ? 'হেল্পলাইন' : 'Helplines'}</button>
            <div className="mobile-account">{account}</div>
          </nav>
          <div className="header-actions">
            <button className="lang" lang={bn ? 'en' : 'bn'} onClick={toggle}>
              <Globe2 size={18} />
              {bn ? 'English' : 'বাংলা'}
            </button>
            <div className="desktop-account">{account}</div>
            <Link
              prefetch={false}
              href={loggedIn ? '/dashboard' : '/register'}
              className="button join"
              onClick={() => setMobile(false)}
            >
              {loggedIn ? <UserRound size={18} /> : <Heart size={18} />}
              <span className="join-full">
                {loggedIn ? (bn ? 'আমার প্রোফাইল' : 'Dashboard') : bn ? 'রক্তদাতা হোন' : 'Become a donor'}
              </span>
              <span className="join-short">
                {loggedIn ? (bn ? 'প্রোফাইল' : 'Profile') : bn ? 'নিবন্ধন' : 'Register'}
              </span>
            </Link>
            <button
              className="icon-button hamburger"
              ref={menuButton}
              aria-label={bn ? 'মেনু' : 'Menu'}
              aria-expanded={mobile}
              aria-controls="navigation"
              onClick={() => setMobile(!mobile)}
            >
              {mobile ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {mobile && (
          <button
            className="menu-overlay"
            aria-label={bn ? 'বন্ধ করুন' : 'Close menu'}
            onClick={() => setMobile(false)}
          />
        )}
      </header>
      <nav
        className="phone-actions"
        aria-label={bn ? 'দ্রুত সেবা' : 'Quick actions'}
        onClick={() => setMobile(false)}
      >
        <Link prefetch={false} href="/#finder" aria-current={pathname === '/' ? 'page' : undefined}>
          <Search size={20} />
          {bn ? 'খুঁজুন' : 'Search'}
        </Link>
        <button onClick={() => setResource('help')}>
          <PhoneCall size={20} />
          {bn ? 'হেল্পলাইন' : 'Helplines'}
        </button>
        <InstallButton />
        <Link
          prefetch={false}
          href={loggedIn ? '/dashboard' : '/login'}
          aria-current={pathname === '/dashboard' || pathname === '/login' ? 'page' : undefined}
        >
          {loggedIn ? <UserRound size={20} /> : <LogIn size={20} />}
          {loggedIn ? (bn ? 'প্রোফাইল' : 'Profile') : bn ? 'লগ ইন' : 'Log in'}
        </Link>
      </nav>
      {resource && <Resources kind={resource} onClose={() => setResource(null)} />}
    </>
  )
}
