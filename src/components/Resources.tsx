'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Phone, X } from 'lucide-react'
import { bloodGroups } from '@/utils/bangladeshData'
import { useLanguage } from './Language'

// Red cell compatibility by ABO and Rh only. Never use this to widen a donor search.
const recipients: Record<string, string[]> = {
  'O-': bloodGroups,
  'O+': ['O+', 'A+', 'B+', 'AB+'],
  'A-': ['A-', 'A+', 'AB-', 'AB+'],
  'A+': ['A+', 'AB+'],
  'B-': ['B-', 'B+', 'AB-', 'AB+'],
  'B+': ['B+', 'AB+'],
  'AB-': ['AB-', 'AB+'],
  'AB+': ['AB+'],
}

export const bloodHotline = '01811 458537'

export default function Resources({ kind, onClose }: { kind: 'guide' | 'help'; onClose: () => void }) {
  const { bn } = useLanguage()
  const [group, setGroup] = useState('O+')
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const modal = dialog.current!
    modal.showModal()
    return () => modal.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      className="resource"
      aria-labelledby="resource-title"
      onCancel={onClose}
      onClick={event => {
        if (event.target === dialog.current) onClose()
      }}
    >
      <div className="stack">
        <div className="spread">
          <h2 id="resource-title">
            {kind === 'guide' ? (bn ? 'রক্তদান নির্দেশিকা' : 'Blood guide') : bn ? 'জরুরি নম্বর' : 'Helplines'}
          </h2>
          <button className="icon-button" onClick={onClose} aria-label={bn ? 'বন্ধ করুন' : 'Close'}>
            <X />
          </button>
        </div>
        {kind === 'help' ? (
          <>
            <p>
              {bn
                ? 'রক্তের জন্য নিকটস্থ হাসপাতাল বা রেড ক্রিসেন্ট ব্লাড সেন্টারে যোগাযোগ করুন।'
                : 'For blood requests, contact your hospital or the Red Crescent Blood Center.'}
            </p>
            <a className="button" href="tel:01811458537">
              <Phone size={18} />
              {bn ? 'রেড ক্রিসেন্ট' : 'Red Crescent'} · {bloodHotline}
            </a>
            <a className="text-link" href="https://bdrcs.org/donate-blood/" target="_blank" rel="noreferrer">
              {bn ? 'জেলাভিত্তিক ব্লাড সেন্টারের নম্বর' : 'Blood center numbers by district'}{' '}
              <ArrowUpRight size={16} />
            </a>
            <hr />
            <a className="button secondary" href="tel:999">
              <Phone size={18} />
              {bn ? 'জাতীয় জরুরি সেবা' : 'National emergency service'} · 999
            </a>
            <a
              className="text-link"
              href="https://www.police.gov.bd/en/hot_line_number"
              target="_blank"
              rel="noreferrer"
            >
              {bn ? 'বাংলাদেশ পুলিশের হটলাইন তালিকা' : 'Bangladesh Police hotline directory'}{' '}
              <ArrowUpRight size={16} />
            </a>
          </>
        ) : (
          <>
            <p>
              {bn
                ? 'লোহিত রক্তকণিকার ক্ষেত্রে ABO ও Rh গ্রুপের সাধারণ মিল দেখুন।'
                : 'Choose a blood group to explore ABO and Rh compatibility for red blood cells.'}
            </p>
            <div className="group-buttons guide-groups">
              {bloodGroups.map(g => (
                <button key={g} aria-pressed={group === g} onClick={() => setGroup(g)}>
                  {g}
                </button>
              ))}
            </div>
            <div aria-live="polite" className="guide-results">
              <p>
                {bn ? group + ' দিতে পারে' : group + ' can donate to'}
                <strong>{recipients[group].join(', ')}</strong>
              </p>
              <p>
                {bn ? group + ' নিতে পারে' : group + ' can receive from'}
                <strong>{bloodGroups.filter(g => recipients[g].includes(group)).join(', ')}</strong>
              </p>
            </div>
            <small>
              {bn
                ? 'রোগীর জন্য হাসপাতাল যে গ্রুপ চেয়েছে সেটিই খুঁজুন। রক্তদানের উপযুক্ততা ও রক্তের মিল হাসপাতাল নিশ্চিত করবে।'
                : 'Search for the exact group your hospital requests. The donation team must confirm donor eligibility and cross-match the blood.'}
            </small>
            <a
              className="text-link"
              href="https://www.redcrossblood.org/donate-blood/blood-types.html"
              target="_blank"
              rel="noreferrer"
            >
              {bn ? 'আমেরিকান রেড ক্রসের নির্দেশিকা' : 'American Red Cross blood types guide'}{' '}
              <ArrowUpRight size={16} />
            </a>
          </>
        )}
      </div>
    </dialog>
  )
}
