'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { ArrowLeft, ArrowRight, PhoneCall, SearchX } from 'lucide-react'
import { placeName } from '@/utils/locations'
import { pageSize, searchUrl, type Filters, type Donor } from '@/utils/search'
import { useLanguage } from './Language'
import DonorCard from './DonorCard'
import { bloodHotline } from './Resources'

type Props = {
  filters: Filters
  page: number
  donors?: Donor[]
  count?: number
  failed?: boolean
  invalid?: boolean
}

export default function Results({ filters, page, donors = [], count = 0, failed, invalid }: Props) {
  const { bn } = useLanguage()
  const router = useRouter()
  const [retrying, startTransition] = useTransition()
  const title = invalid
    ? bn
      ? 'সার্চের তথ্য সঠিক নয়'
      : 'Check your search filters'
    : failed
      ? bn
        ? 'দাতাদের তালিকা লোড করা যায়নি'
        : 'Donor directory unavailable'
      : !donors.length
        ? bn
          ? 'কোনো দাতা পাওয়া যায়নি'
          : 'No available donors found'
        : bn
          ? 'যোগাযোগ করা যাবে'
          : 'Available donors'
  const summary = [filters.blood_group, filters.upazila, filters.district || filters.division]
    .filter(Boolean)
    .map(item => placeName(item, bn))
  const broader = { ...filters }
  if (broader.upazila) broader.upazila = ''
  else if (broader.district) broader.district = ''
  else broader.division = ''

  return (
    <>
      <div className="spread result-title">
        <div>
          <h2>
            {title}
            {count > 0 && <span> ({count.toLocaleString(bn ? 'bn-BD' : 'en')})</span>}
          </h2>
          {!invalid && summary.length > 0 && <p>{summary.join(' · ')}</p>}
        </div>
        <a href="#finder" className="text-link">
          {bn ? 'সার্চ বদলান' : 'Edit search'}
        </a>
      </div>
      {donors.length > 0 ? (
        <>
          <div className="donors">
            {donors.map((donor, index) => (
              <DonorCard key={donor.phone + '-' + index} donor={donor} />
            ))}
          </div>
          {count > pageSize && (
            <nav className="pagination">
              {page > 1 && (
                <Link prefetch={false} className="button secondary" href={searchUrl(filters, page - 1)}>
                  <ArrowLeft size={16} />
                  {bn ? 'আগের' : 'Previous'}
                </Link>
              )}
              <span>
                {page} / {Math.ceil(count / pageSize)}
              </span>
              {page * pageSize < count && (
                <Link prefetch={false} className="button secondary" href={searchUrl(filters, page + 1)}>
                  {bn ? 'পরের' : 'Next'}
                  <ArrowRight size={16} />
                </Link>
              )}
            </nav>
          )}
        </>
      ) : (
        <div className="panel no-results stack">
          <SearchX size={36} />
          <p>
            {invalid
              ? bn
                ? 'তালিকা থেকে রক্তের গ্রুপ ও এলাকা বেছে নিন।'
                : 'Select a blood group and location from the list above.'
              : failed
                ? bn
                  ? 'আবার চেষ্টা করুন অথবা রেড ক্রিসেন্টে ফোন করুন।'
                  : 'Please try again or contact the Red Crescent Blood Center.'
                : bn
                  ? 'আরও বড় এলাকা বেছে নিন অথবা রেড ক্রিসেন্টে ফোন করুন।'
                  : 'Try a wider search area or call the Red Crescent Blood Center.'}
          </p>
          <div className="actions">
            {failed ? (
              <button
                disabled={retrying}
                className="button secondary"
                onClick={() => startTransition(() => router.refresh())}
              >
                {retrying ? '…' : bn ? 'আবার চেষ্টা করুন' : 'Try again'}
              </button>
            ) : (
              !invalid &&
              (filters.division || page > 1) && (
                <Link
                  prefetch={false}
                  className="button secondary"
                  href={searchUrl(page > 1 ? filters : broader)}
                >
                  {page > 1 ? (bn ? 'প্রথম পাতা' : 'First page') : bn ? 'এলাকা বাড়ান' : 'Widen search'}
                </Link>
              )
            )}
            <a className="button" href="tel:01811458537">
              <PhoneCall size={17} />
              {bn ? 'রেড ক্রিসেন্ট' : 'Red Crescent'} · {bloodHotline}
            </a>
          </div>
        </div>
      )}
    </>
  )
}
