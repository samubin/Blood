import assert from 'node:assert/strict'

const base = new URL(process.argv[2] || 'http://localhost:3000')
async function check(path, expected = 200) {
  const response = await fetch(new URL(path, base), {
    redirect: 'manual',
    signal: AbortSignal.timeout(20000),
  })
  assert.equal(response.status, expected, path)
  return response
}

const manifest = await (await check('/manifest.webmanifest')).json()
assert.equal(manifest.display, 'standalone')
assert.equal(manifest.start_url, '/')
for (const size of ['192x192', '512x512']) {
  const icon = manifest.icons.find(i => i.sizes === size)
  assert.ok(icon)
  assert.match((await check(icon.src)).headers.get('content-type'), /image\/png/)
}
assert.match((await check('/sw.js')).headers.get('cache-control'), /no-store/)
const fallback = await (await check('/offline.html')).text()
assert.ok(fallback.includes('tel:999') && fallback.includes('tel:01811458537'))
console.log('Install assets and offline contacts passed')

for (const path of ['/', '/login', '/register', '/forgot-password', '/reset-password']) await check(path)
const dashboard = await check('/dashboard', 307)
assert.equal(new URL(dashboard.headers.get('location'), base).pathname, '/login')
const results = await (await check('/?show=all')).text()
assert.ok(
  results.includes('Available donors') || results.includes('No available donors found'),
  'Directory response',
)
assert.ok(!results.includes('Donor directory unavailable'), 'Supabase search failed')
const invalid = await (await check('/?blood_group=invalid')).text()
assert.ok(invalid.includes('Check your search filters'))
console.log('Public routes, guest redirect, search and filter validation passed')
