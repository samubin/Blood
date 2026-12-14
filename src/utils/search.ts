import { bloodGroups } from './bangladeshData'
import { divisions, districts, divisionFor, upazilasFor, type LocationFields } from './locations'

export type Filters = LocationFields & { blood_group: string }
export type Query = Record<string, string | string[] | undefined>
export const pageSize = 9

export function parseSearch(params: Query) {
  const read = (name: string) => (typeof params[name] === 'string' ? params[name] : '')
  const district = read('district')
  const division = read('division') || divisionFor(district)
  const blood_group = read('blood_group')
  const upazila = read('upazila')
  const filters = { blood_group, division, district, upazila }
  const invalid =
    Object.keys(filters).some(key => Array.isArray(params[key])) ||
    !!(blood_group && !bloodGroups.includes(blood_group)) ||
    !!(division && !divisions.includes(division)) ||
    !!(district && (!districts.includes(district) || divisionFor(district) !== division)) ||
    !!(upazila && !upazilasFor(district).includes(upazila))
  const page = Math.min(10000, Math.max(1, parseInt(read('page'), 10) || 1))
  return {
    filters,
    invalid,
    page,
    active: invalid || Object.values(filters).some(Boolean) || params.show === 'all',
  }
}

export function searchUrl(filters: Filters, page = 1) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, value)
  }
  if (!params.size) params.set('show', 'all')
  if (page > 1) params.set('page', String(page))
  return '/?' + params + '#results'
}

export type Donor = {
  full_name: string
  blood_group: string
  phone: string
  upazila: string
  district: string
  division: string
  donation_count: number
  match_count: number
}
