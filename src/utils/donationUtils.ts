// Preserve the network's existing listing intervals. Hospital screening is separate.
export function getRequiredIntervalDays(gender?: string | null) {
  return gender === 'female' ? 120 : 90
}

const day = 86400000

export function dhakaDate(offsetDays = 0, now = new Date()) {
  const date = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
  return new Date(Date.parse(date) + offsetDays * day).toISOString().slice(0, 10)
}

export function formatDate(date: string, bn = false) {
  return new Date(date).toLocaleDateString(bn ? 'bn-BD' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Dhaka',
  })
}

export function getDaysSinceDonation(lastDonationDate?: string | null) {
  if (!lastDonationDate) return null
  const last = Date.parse(lastDonationDate)
  if (Number.isNaN(last)) return null
  return Math.floor((Date.parse(dhakaDate()) - last) / day)
}

export function getCooldownStatus(lastDonationDate?: string | null, gender?: string | null) {
  const requiredDays = getRequiredIntervalDays(gender)
  const daysSince = getDaysSinceDonation(lastDonationDate)
  const daysRemaining = daysSince === null ? 0 : Math.max(0, requiredDays - daysSince)
  return {
    isEligible: daysRemaining === 0,
    daysSince,
    requiredDays,
    daysRemaining,
    nextEligibleDateStr: daysRemaining ? formatDate(dhakaDate(daysRemaining)) : null,
  }
}
