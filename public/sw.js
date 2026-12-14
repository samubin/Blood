// Only the emergency fallback is stored. All accounts and searches stay network-only.
const cacheName = 'roktodan-offline-v1'
const fallback = '/offline.html'

self.addEventListener('install', event => {
  event.waitUntil(
    caches
      .open(cacheName)
      .then(cache => cache.add(fallback))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', event => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys()
      await Promise.all(
        names
          .filter(name => name.startsWith('roktodan-offline-') && name !== cacheName)
          .map(name => caches.delete(name)),
      )
      await self.clients.claim()
    })(),
  )
})

self.addEventListener('fetch', event => {
  const request = event.request
  if (
    request.mode !== 'navigate' ||
    request.method !== 'GET' ||
    new URL(request.url).origin !== self.location.origin
  )
    return
  event.respondWith(
    fetch(request).catch(
      async () =>
        (await caches.match(fallback, { cacheName })) ||
        new Response('Offline. Please reconnect.', { status: 503 }),
    ),
  )
})
