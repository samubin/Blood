import Link from 'next/link'

export default function Brand() {
  return (
    <Link className="brand" href="/" aria-label="Roktodan">
      <svg aria-hidden="true" viewBox="0 0 40 44" width="37" height="41">
        <path fill="currentColor" d="M20 1C17 1 3 18 3 26a17 17 0 0 0 34 0C37 18 23 1 20 1Z" />
        <path fill="white" d="M20 35C9 28 9 24 12 21c2-2 6-2 8 1 2-3 6-3 8-1 3 3 3 7-8 14Z" />
      </svg>
      Roktodan
    </Link>
  )
}
