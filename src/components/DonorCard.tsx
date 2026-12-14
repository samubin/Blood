'use client'

import { useState } from 'react'
import { Check, Copy, MapPin, Phone } from 'lucide-react'
import { useLanguage } from './Language'
import { placeName } from '@/utils/locations'
import type { Donor } from '@/utils/search'

export default function DonorCard({ donor }: { donor: Donor }) {
  const { bn } = useLanguage()
  const [copied, setCopied] = useState<boolean | null>(null)
  const donations = donor.donation_count
  async function copy() {
    try {
      await navigator.clipboard.writeText(donor.phone)
      setCopied(true)
    } catch {
      setCopied(false)
    }
    setTimeout(() => setCopied(null), 2500)
  }

  return (
    <article className="panel donor">
      <div className="donor-main">
        <strong className="blood-badge">{donor.blood_group}</strong>
        <div>
          <h3>{donor.full_name}</h3>
          <p>
            <MapPin size={15} />
            {[donor.upazila, placeName(donor.district || donor.division, bn)].filter(Boolean).join(', ')}
          </p>
        </div>
      </div>
      <div className="spread">
        <span className="available">{bn ? 'সাড়া দিতে প্রস্তুত' : 'Available'}</span>
        <small>
          {bn ? donations + ' বার রক্তদান' : donations === 1 ? '1 donation' : donations + ' donations'}
        </small>
      </div>
      <div className="contact">
        <a className="button" href={'tel:' + donor.phone.replace(/[^0-9+]/g, '')}>
          <Phone size={17} />
          {donor.phone}
        </a>
        <button className="button secondary" onClick={copy} aria-label={bn ? 'নম্বর কপি করুন' : 'Copy number'}>
          {copied ? <Check size={18} /> : <Copy size={18} />}
        </button>
      </div>
      <span role="status">
        {copied === false
          ? bn
            ? 'নম্বর চেপে ধরে কপি করুন'
            : 'Select the number to copy it manually.'
          : copied && (bn ? 'কপি হয়েছে' : 'Copied')}
      </span>
    </article>
  )
}
