'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Droplet, LoaderCircle, RotateCcw, Search } from 'lucide-react'
import { bloodGroups } from '@/utils/bangladeshData'
import { emptyLocation } from '@/utils/locations'
import { searchUrl, type Filters } from '@/utils/search'
import { useLanguage } from './Language'
import Locations from './Locations'

const empty = { blood_group: '', ...emptyLocation }

export default function SearchForm({ initial = empty, active }: { initial?: Filters; active: boolean }) {
  const { bn } = useLanguage()
  const [filters, setFilters] = useState(initial)
  const [pending, startTransition] = useTransition()
  const router = useRouter()

  function search() {
    const url = searchUrl(filters)
    startTransition(() => {
      if (url.split('#')[0] === window.location.pathname + window.location.search) {
        router.refresh()
        document.getElementById('results')?.scrollIntoView()
      } else {
        router.push(url)
      }
    })
  }

  function reset() {
    setFilters(empty)
    if (active) router.push('/#finder', { scroll: false })
  }

  return (
    <form
      className="finder panel"
      id="finder"
      aria-label={bn ? 'রক্তদাতা খুঁজুন' : 'Donor search'}
      onSubmit={event => {
        event.preventDefault()
        search()
      }}
    >
      <div className="spread">
        <h2 id="group-label">
          <Droplet aria-hidden="true" fill="currentColor" size={18} />
          {bn ? 'রক্তের গ্রুপ' : 'Blood group'}
        </h2>
        <button
          className="reset"
          type="button"
          onClick={reset}
          disabled={!active && !Object.values(filters).some(Boolean)}
        >
          <RotateCcw size={15} /> {bn ? 'মুছুন' : 'Reset'}
        </button>
      </div>
      <div role="group" aria-labelledby="group-label" className="group-buttons">
        {['', ...bloodGroups].map(group => (
          <button
            type="button"
            key={group}
            aria-pressed={filters.blood_group === group}
            onClick={() => setFilters({ ...filters, blood_group: group })}
          >
            {group || (bn ? 'সব' : 'All')}
          </button>
        ))}
      </div>
      <div className="search-row">
        <Locations value={filters} onChange={next => setFilters({ ...filters, ...next })} />
        <button className="button search-button" disabled={pending}>
          {pending ? (
            <LoaderCircle size={20} className="animate-spin" />
          ) : (
            <Search size={20} strokeWidth={2.3} />
          )}
          {bn ? 'রক্তদাতা খুঁজুন' : 'Search donors'}
        </button>
      </div>
    </form>
  )
}
