const CACHE_NAME = 'commercesphere-pwa-placeholder-v1'
const OFFLINE_URL = '/offline.html'

self.addEventListener('install', (event) => {
  // Caches only the offline shell in placeholder mode. Production rollouts can
  // extend this to runtime routes and asset strategies when API contracts settle.
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll([OFFLINE_URL, '/'])
    }),
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => {
            if (key !== CACHE_NAME) {
              return caches.delete(key)
            }
            return Promise.resolve(true)
          }),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') {
    return
  }

  event.respondWith(
    fetch(event.request).catch(async () => {
      const cachedResponse = await caches.match(event.request)

      if (cachedResponse) {
        return cachedResponse
      }

      return caches.match(OFFLINE_URL)
    }),
  )
})
