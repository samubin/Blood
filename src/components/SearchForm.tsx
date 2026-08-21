'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { bangladeshData, bloodGroups } from '@/utils/bangladeshData'
import { Search, RefreshCw, ChevronDown, MapPin, Droplet, Building2, Map, X, Loader2 } from 'lucide-react'

const selectClass =
  'w-full h-12 rounded-xl border border-zinc-200/90 bg-white/95 px-3.5 pl-10 text-xs sm:text-sm font-semibold text-zinc-900 appearance-none focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-100 dark:border-zinc-700 dark:bg-zinc-800/95 dark:text-white dark:focus:border-red-500 dark:focus:ring-red-900/30 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer shadow-2xs'

export default function SearchForm() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [bloodGroup, setBloodGroup] = useState(searchParams.get('blood_group') || '')
  const [division, setDivision] = useState(searchParams.get('division') || '')
  const [district, setDistrict] = useState(searchParams.get('district') || '')
  const [upazila, setUpazila] = useState(searchParams.get('upazila') || '')
  const [searching, setSearching] = useState(false)

  // Sync state if URL changes
  useEffect(() => {
    setBloodGroup(searchParams.get('blood_group') || '')
    setDivision(searchParams.get('division') || '')
    setDistrict(searchParams.get('district') || '')
    setUpazila(searchParams.get('upazila') || '')
  }, [searchParams])

  const divisions = Object.keys(bangladeshData)
  const districts = division ? Object.keys(bangladeshData[division] || {}) : []
  const upazilas = division && district ? bangladeshData[division][district] || [] : []

  const handleDivisionChange = (val: string) => {
    setDivision(val)
    setDistrict('')
    setUpazila('')
  }

  const handleDistrictChange = (val: string) => {
    setDistrict(val)
    setUpazila('')
  }

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    setSearching(true)
    const params = new URLSearchParams()
    if (bloodGroup) params.set('blood_group', bloodGroup)
    if (division) params.set('division', division)
    if (district) params.set('district', district)
    if (upazila) params.set('upazila', upazila)

    const queryStr = params.toString()
    router.push(queryStr ? `/?${queryStr}` : '/')
    setTimeout(() => setSearching(false), 800)
  }

  const handleReset = () => {
    setBloodGroup('')
    setDivision('')
    setDistrict('')
    setUpazila('')
    router.push('/')
  }

  const removeFilter = (key: 'blood_group' | 'division' | 'district' | 'upazila') => {
    const params = new URLSearchParams(searchParams.toString())
    if (key === 'blood_group') {
      setBloodGroup('')
      params.delete('blood_group')
    } else if (key === 'division') {
      setDivision('')
      setDistrict('')
      setUpazila('')
      params.delete('division')
      params.delete('district')
      params.delete('upazila')
    } else if (key === 'district') {
      setDistrict('')
      setUpazila('')
      params.delete('district')
      params.delete('upazila')
    } else if (key === 'upazila') {
      setUpazila('')
      params.delete('upazila')
    }
    const q = params.toString()
    router.push(q ? `/?${q}` : '/')
  }

  const hasFilter = bloodGroup || division || district || upazila

  return (
    <div className="w-full rounded-3xl border border-red-100/80 bg-white/90 shadow-xl shadow-red-950/5 dark:border-zinc-800 dark:bg-zinc-900/90 backdrop-blur-2xl overflow-hidden">
      <form onSubmit={handleSubmit}>
        <div className="p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[11px] font-black uppercase tracking-wider text-red-600 dark:text-red-400 flex items-center gap-1.5">
              <Search className="h-3.5 w-3.5" /> Direct Donor Search
            </span>
            {hasFilter && (
              <button
                type="button"
                onClick={handleReset}
                className="text-xs font-bold text-zinc-500 hover:text-red-600 dark:text-zinc-400 dark:hover:text-red-400 flex items-center gap-1 cursor-pointer transition-colors"
              >
                <RefreshCw className="h-3 w-3" />
                Reset Filters
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Blood Group */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Blood Group
              </label>
              <div className="relative">
                <Droplet className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-red-500" />
                <select
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className={selectClass}
                >
                  <option value="">All Blood Groups</option>
                  {bloodGroups.map((g) => (
                    <option key={g} value={g}>
                      {g} Group
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              </div>
            </div>

            {/* Division */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Division
              </label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <select
                  value={division}
                  onChange={(e) => handleDivisionChange(e.target.value)}
                  className={selectClass}
                >
                  <option value="">All Divisions</option>
                  {divisions.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              </div>
            </div>

            {/* District */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                District
              </label>
              <div className="relative">
                <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <select
                  value={district}
                  disabled={!division}
                  onChange={(e) => handleDistrictChange(e.target.value)}
                  className={selectClass}
                >
                  <option value="">{division ? 'All Districts' : 'Select Division First'}</option>
                  {districts.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              </div>
            </div>

            {/* Upazila */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Upazila / Area
              </label>
              <div className="relative">
                <Map className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <select
                  value={upazila}
                  disabled={!district}
                  onChange={(e) => setUpazila(e.target.value)}
                  className={selectClass}
                >
                  <option value="">{district ? 'All Upazilas' : 'Select District First'}</option>
                  {upazilas.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Active Filter Chips Bar & Submit Action */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-zinc-100 dark:border-zinc-800/80 px-4 py-3.5 sm:px-6 bg-zinc-50/80 dark:bg-zinc-800/40">
          <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
            {hasFilter ? (
              <>
                <span className="text-[11px] font-bold text-zinc-400 mr-1">Active:</span>
                {bloodGroup && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-400 px-2.5 py-1 text-xs font-black">
                    {bloodGroup}
                    <button
                      type="button"
                      onClick={() => removeFilter('blood_group')}
                      className="hover:text-red-900 cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {division && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-zinc-200/80 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200 px-2.5 py-1 text-xs font-bold">
                    {division}
                    <button
                      type="button"
                      onClick={() => removeFilter('division')}
                      className="hover:text-zinc-900 cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {district && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-zinc-200/80 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200 px-2.5 py-1 text-xs font-bold">
                    {district}
                    <button
                      type="button"
                      onClick={() => removeFilter('district')}
                      className="hover:text-zinc-900 cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {upazila && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-zinc-200/80 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200 px-2.5 py-1 text-xs font-bold">
                    {upazila}
                    <button
                      type="button"
                      onClick={() => removeFilter('upazila')}
                      className="hover:text-zinc-900 cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
              </>
            ) : (
              <span className="text-xs text-zinc-400 font-medium hidden sm:inline-block">
                Select your required blood group or location to filter donors.
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={searching}
            className="w-full sm:w-auto inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 px-6 text-sm font-extrabold text-white shadow-md shadow-red-500/25 hover:from-red-700 hover:to-rose-700 active:scale-95 transition-all cursor-pointer disabled:opacity-80"
          >
            {searching ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Searching Donors...</span>
              </>
            ) : (
              <>
                <Search className="h-4 w-4" />
                <span>Find Donors Now</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
