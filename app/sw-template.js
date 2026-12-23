// Service worker template. The build (see vite.config.ts) fills in the version and file list below.
// A new version installs in the background and takes over the next time the app is opened.
const CACHE = 'chitpick-__VERSION__'
const PRECACHE = __PRECACHE__

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k.startsWith('chitpick-') && k !== CACHE).map((k) => caches.delete(k))),
      ),
  )
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return

  // single-page app: every page load gets the cached shell
  if (request.mode === 'navigate') {
    event.respondWith(caches.match('/', { ignoreVary: true }).then((hit) => hit || fetch(request)))
    return
  }

  // cache first, and remember anything new (e.g. audio added after the build)
  event.respondWith(
    caches.match(request, { ignoreVary: true }).then(
      (hit) =>
        hit ||
        fetch(request).then((response) => {
          if (response.ok) {
            const copy = response.clone()
            caches.open(CACHE).then((cache) => cache.put(request, copy))
          }
          return response
        }),
    ),
  )
})


