import Link from 'next/link'
import Image from 'next/image'
import { Heart, PhoneCall, ShieldCheck, MapPin } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="w-full border-t border-red-100/70 bg-white/70 backdrop-blur-xl dark:border-zinc-800/80 dark:bg-zinc-950/80 pt-12 pb-8 text-zinc-600 dark:text-zinc-400">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-zinc-100 dark:border-zinc-800/80">
          {/* Col 1: Brand Info */}
          <div className="md:col-span-1 space-y-3">
            <Link href="/" className="flex items-center gap-2">
              <div className="relative h-8 w-8 shrink-0 flex items-center justify-center">
                <Image src="/logo.png" alt="Roktodan Logo" fill sizes="32px" className="object-contain" />
              </div>
              <span className="text-lg font-black tracking-tight text-zinc-900 dark:text-white">
                Roktodan<span className="text-red-600">.online</span>
              </span>
            </Link>
            <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
              A free, community-powered blood donation network connecting patients and voluntary blood donors across all 64 districts of Bangladesh.
            </p>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="h-4 w-4" />
              <span>100% Free · No Middleman</span>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="space-y-3">
            <p className="text-xs font-black uppercase tracking-wider text-zinc-900 dark:text-white">
              Platform Links
            </p>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/" className="hover:text-red-600 dark:hover:text-red-400 transition-colors">
                  Find Blood Donors
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-red-600 dark:hover:text-red-400 transition-colors">
                  Register as a Donor
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-red-600 dark:hover:text-red-400 transition-colors">
                  Donor Login &amp; Profile
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-red-600 dark:hover:text-red-400 transition-colors">
                  Donor Dashboard &amp; Logs
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Emergency Contacts */}
          <div className="space-y-3">
            <p className="text-xs font-black uppercase tracking-wider text-zinc-900 dark:text-white">
              Bangladesh Emergency
            </p>
            <ul className="space-y-2 text-xs">
              <li className="flex items-center gap-1.5">
                <PhoneCall className="h-3.5 w-3.5 text-red-500 shrink-0" />
                <a href="tel:999" className="hover:text-red-600 font-bold">National Helpline: 999</a>
              </li>
              <li className="flex items-center gap-1.5">
                <PhoneCall className="h-3.5 w-3.5 text-red-500 shrink-0" />
                <a href="tel:01714010869" className="hover:text-red-600">Quantum Blood Lab: 01714-010869</a>
              </li>
              <li className="flex items-center gap-1.5">
                <PhoneCall className="h-3.5 w-3.5 text-red-500 shrink-0" />
                <a href="tel:029116563" className="hover:text-red-600">Red Crescent Center: 02-9116563</a>
              </li>
              <li className="flex items-center gap-1.5">
                <PhoneCall className="h-3.5 w-3.5 text-red-500 shrink-0" />
                <a href="tel:029668690" className="hover:text-red-600">Sandhani DMCH: 02-9668690</a>
              </li>
            </ul>
          </div>

          {/* Col 4: Safety Notice */}
          <div className="space-y-3">
            <p className="text-xs font-black uppercase tracking-wider text-zinc-900 dark:text-white">
              Safety &amp; Health
            </p>
            <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
              Roktodan.online is a voluntary matching platform. Always cross-match blood at a certified hospital or pathological laboratory before transfusion.
            </p>
            <div className="flex items-center gap-1 text-[11px] text-zinc-400 dark:text-zinc-500">
              <MapPin className="h-3.5 w-3.5 text-red-500 shrink-0" />
              <span>Covering 64 Districts, Bangladesh</span>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-400 dark:text-zinc-500">
          <div className="flex items-center gap-1.5 font-medium">
            <Heart className="h-4 w-4 fill-red-500 text-red-500 animate-pulse" />
            <span>Built with care for humanity across Bangladesh</span>
          </div>
          <p className="font-medium">
            &copy; {new Date().getFullYear()} Roktodan.online. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
