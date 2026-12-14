import { Suspense } from 'react'
import { createClient } from '@/utils/supabase/server'
import { configured } from '@/utils/supabase/config'
import { parseSearch, type Query, type Filters, type Donor } from '@/utils/search'
import SearchForm from '@/components/SearchForm'
import Results from '@/components/Results'
import { Hero, HowItWorks, SearchLoading } from '@/components/HomeContent'

async function SearchResults({ filters, page }: { filters: Filters; page: number }) {
  const fallback = <Results filters={filters} page={page} failed />
  if (!configured) return fallback
  let donors: Donor[]
  let total: number

  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .rpc('search_donors', {
        wanted_group: filters.blood_group,
        wanted_division: filters.division,
        wanted_district: filters.district,
        wanted_upazila: filters.upazila,
        page_number: page,
      })
      .abortSignal(AbortSignal.timeout(10000))
    if (error) return fallback
    donors = data ?? []
    total = donors[0]?.match_count ?? 0
  } catch {
    return fallback
  }
  return <Results filters={filters} page={page} donors={donors} count={total} />
}

export default async function Home({ searchParams }: { searchParams: Promise<Query> }) {
  const { filters, page, invalid, active } = parseSearch(await searchParams)
  const key = JSON.stringify(filters)
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <Hero />
          <SearchForm key={key} initial={invalid ? undefined : filters} active={active} />
        </div>
      </section>
      {active && (
        <section className="wrap results" tabIndex={-1} id="results" aria-live="polite">
          <Suspense key={key + page} fallback={<SearchLoading />}>
            {invalid ? (
              <Results filters={filters} page={page} invalid />
            ) : (
              <SearchResults filters={filters} page={page} />
            )}
          </Suspense>
        </section>
      )}
      <HowItWorks />
    </>
  )
}
