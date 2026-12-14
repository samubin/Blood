'use client'

import { Building2, ChevronDown, Map, MapPin } from 'lucide-react'
import { bangladeshData } from '@/utils/bangladeshData'
import {
  divisions,
  districts,
  divisionFor,
  upazilasFor,
  placeName,
  type LocationFields,
} from '@/utils/locations'
import { useLanguage } from './Language'

type Props = {
  value: LocationFields
  onChange: (next: LocationFields) => void
  required?: boolean
}

export default function Locations({ value, onChange, required = false }: Props) {
  const { bn } = useLanguage()
  const { division, district, upazila } = value
  const districtOptions =
    division && divisions.includes(division) ? Object.keys(bangladeshData[division]).sort() : districts
  const controls = [
    {
      name: 'division',
      label: bn ? 'বিভাগ' : 'Division',
      all: bn ? 'সব বিভাগ' : 'All divisions',
      options: divisions,
      Icon: Map,
      selected: division,
      change: (next: string) => onChange({ division: next, district: '', upazila: '' }),
    },
    {
      name: 'district',
      label: bn ? 'জেলা' : 'District',
      all: bn ? 'সব জেলা' : 'All districts',
      options: districtOptions,
      Icon: Building2,
      selected: district,
      change: (next: string) =>
        onChange({ division: next ? divisionFor(next) : division, district: next, upazila: '' }),
    },
    {
      name: 'upazila',
      label: bn ? 'উপজেলা / এলাকা' : 'Upazila / Area',
      all: bn ? 'সব উপজেলা' : 'All upazilas',
      options: upazilasFor(district),
      Icon: MapPin,
      selected: upazila,
      change: (next: string) => onChange({ division, district, upazila: next }),
    },
  ]

  return controls.map(({ name, label, all, options, Icon, selected, change }) => (
    <label key={name} className="field">
      {label}
      <span className="select-wrap">
        <Icon size={18} />
        <select
          className="control"
          required={required}
          name={name}
          value={selected}
          onChange={event => change(event.target.value)}
          disabled={name === 'upazila' && !district}
        >
          <option value="">{required ? (bn ? 'বেছে নিন' : 'Select') : all}</option>
          {selected && !options.includes(selected) && <option value={selected}>{selected}</option>}
          {options.map(option => (
            <option key={option} value={option}>
              {placeName(option, bn)}
            </option>
          ))}
        </select>
        <ChevronDown size={17} />
      </span>
    </label>
  ))
}
