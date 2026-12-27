const pageCache = 'mathe-pages-v1'
const assetCache = 'mathe-assets-v1'
const pruneInterval = 20
let assetWrites = 0
let pageWrites = 0

self.addEventListener('install', (event) => event.waitUntil(self.skipWaiting()))
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name.startsWith('matheSsg-prod-')) {
          await caches.delete(name)
        }
      }
      await self.clients.claim()
    })()
  )
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) {
    return
  }

  // Cached pages from before the WebP and SVG migration still use these assets.
  const asset =
    url.pathname.startsWith('/question-images/') ||
    (url.pathname.startsWith('/_nuxt/') && !url.pathname.startsWith('/_nuxt/builds/')) ||
    url.pathname.startsWith('/material-icons/')
  const page =
    request.mode === 'navigate' ||
    url.pathname.endsWith('/_payload.json') ||
    url.pathname.startsWith('/question-data/')
  if (!asset && !page) {
    return
  }

  event.respondWith(
    (async () => {
      const cache = await caches.open(asset ? assetCache : pageCache)
      const cached = await cache.match(request)
      if (asset && cached) {
        return cached
      }
      try {
        const response = await fetch(request)
        if (response.ok) {
          const copy = response.clone()
          event.waitUntil(
            (async () => {
              await cache.put(request, copy)
              const count = asset ? ++assetWrites : ++pageWrites
              if (count % pruneInterval !== 0) {
                return
              }
              const entries = await cache.keys()
              const limit = asset ? 500 : 150
              await Promise.all(
                entries
                  .slice(0, Math.max(0, entries.length - limit))
                  .map((key) => cache.delete(key))
              )
            })()
          )
        }
        return response
      } catch (error) {
        if (cached) {
          return cached
        }
        throw error
      }
    })()
  )
})
