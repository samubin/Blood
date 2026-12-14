'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, HeartHandshake, LoaderCircle, MapPin, PhoneCall, Search } from 'lucide-react'
import { useLanguage } from './Language'

export function Hero() {
  const { bn } = useLanguage()
  return (
    <div className="hero-intro">
      <div className="intro-copy">
        <h1>
          {bn ? 'আপনার কাছেই' : 'Find blood donors'}{' '}
          <span>
            {bn ? 'রক্তদাতা খুঁজুন' : 'near you.'}
            <svg aria-hidden="true" viewBox="0 0 300 20" preserveAspectRatio="none">
              <path d="M3 14Q120 -8 293 10Q304 13 293 14Q148 6 10 19Z" fill="currentColor" />
            </svg>
          </span>
        </h1>
        <p>
          {bn
            ? 'সারা বাংলাদেশের স্বেচ্ছাসেবী রক্তদাতাদের সঙ্গে সরাসরি কথা বলুন। খুঁজতে নিবন্ধন বা টাকা লাগে না।'
            : 'Contact volunteer donors across Bangladesh for free. No account needed.'}
        </p>
      </div>
      <Image
        className="hero-art"
        alt=""
        src="/community.webp"
        width={1706}
        height={922}
        preload
        sizes="(max-width: 680px) 260px, (max-width: 1220px) 46vw, 568px"
      />
    </div>
  )
}

export function SearchLoading() {
  const { bn } = useLanguage()
  return (
    <div className="pending">
      <LoaderCircle className="animate-spin" />
      {bn ? 'খোঁজা হচ্ছে…' : 'Searching for donors…'}
    </div>
  )
}

export function HowItWorks() {
  const { bn } = useLanguage()
  const steps = [
    {
      Icon: Search,
      title: bn ? 'রক্তের গ্রুপ বাছুন' : 'Choose a blood group',
      detail: bn
        ? 'হাসপাতাল যে রক্তের গ্রুপ চেয়েছে সেটি বেছে নিন।'
        : 'Select the blood group your hospital has requested.',
    },
    {
      Icon: MapPin,
      title: bn ? 'এলাকা বাছুন' : 'Pick a location',
      detail: bn
        ? 'কাছাকাছি কাউকে পেতে জেলা বা উপজেলা দিয়ে খুঁজুন।'
        : 'Narrow your search to a district or upazila near the hospital.',
    },
    {
      Icon: PhoneCall,
      title: bn ? 'সরাসরি ফোন করুন' : 'Call a donor',
      detail: bn
        ? 'হাসপাতালের নাম ও সময় জানিয়ে দাতার সম্মতি নিন।'
        : 'Share the hospital name and timing to confirm availability.',
    },
  ]
  return (
    <section className="wrap how" id="how">
      <h2>{bn ? 'যেভাবে কাজ করে' : 'How it works'}</h2>
      <ol>
        {steps.map(({ Icon, title, detail }, index) => (
          <li key={index}>
            <div className="step-icon">
              <Icon size={27} strokeWidth={1.9} />
            </div>
            <div>
              <h3>{title}</h3>
              <p>{detail}</p>
            </div>
            {index < 2 && (
              <svg className="step-line" viewBox="0 0 200 32" fill="none" aria-hidden="true">
                <path d="M2 25Q93 -12 195 22" stroke="currentColor" strokeWidth="1.6" strokeDasharray="5 6" />
                <path
                  d="m189 14 8 9-12 3"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                />
              </svg>
            )}
          </li>
        ))}
      </ol>
      <div className="invite">
        <HeartHandshake size={44} strokeWidth={1.65} />
        <div>
          <h2>{bn ? 'রক্ত দিতে চান?' : 'Want to donate blood?'}</h2>
          <p>
            {bn
              ? 'প্রোফাইল খুলুন এবং কখন যোগাযোগ করা যাবে তা নিজেই ঠিক করুন।'
              : 'Create a donor profile and choose when people can contact you.'}
          </p>
        </div>
        <Link prefetch={false} href="/register" className="button">
          {bn ? 'রক্তদাতা হোন' : 'Become a donor'} <ArrowRight size={18} />
        </Link>
      </div>
    </section>
  )
}
