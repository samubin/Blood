import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Roktodan – Blood Donors Bangladesh',
    short_name: 'Roktodan',
    description: 'Find volunteer blood donors across Bangladesh and call them directly.',
    lang: 'en',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#fffbf4',
    theme_color: '#ffffff',
    icons: [
      { src: '/app-192.png', type: 'image/png', sizes: '192x192', purpose: 'any' },
      { src: '/app-512.png', type: 'image/png', sizes: '512x512', purpose: 'any' },
      { src: '/app-maskable.png', type: 'image/png', sizes: '512x512', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Find donors', url: '/#finder' },
      { name: 'My donations', url: '/dashboard' },
    ],
  }
}
