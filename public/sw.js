// The site offline: pages come from the network, and from the last visit when there is none. Built files never change, so they come from the cache first.
const CACHE = 'maoudia-3', FILES = 'maoudia-files-3', OFFLINE = '/offline.html', MANY = 260

self.addEventListener('install', (event) => { self.skipWaiting(); event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(['/', '/fr/', OFFLINE]))) })
// It also clears the caches of the former site.
self.addEventListener('activate', (event) => event.waitUntil((async () => {
  for (const name of await caches.keys()) if (name !== CACHE && name !== FILES) await caches.delete(name)
  await self.clients.claim()
})()))

async function keep(name, request, response) {
  if (!response.ok || response.type !== 'basic') return
  const cache = await caches.open(name); await cache.put(request, response)
  const all = await cache.keys(); if (all.length > MANY) await Promise.all(all.slice(0, all.length - MANY).map((old) => cache.delete(old)))
}
async function page(event) {
  try {
    const response = await fetch(event.request); event.waitUntil(keep(CACHE, event.request, response.clone())); return response
  } catch { return await caches.match(event.request, { ignoreSearch: true }) ?? await caches.match(OFFLINE) }
}
async function file(event) {
  const found = await caches.match(event.request); if (found) return found
  const response = await fetch(event.request); event.waitUntil(keep(FILES, event.request, response.clone())); return response
}
self.addEventListener('fetch', (event) => {
  const { request } = event, { origin, pathname } = new URL(request.url)
  if (request.method !== 'GET' || origin !== location.origin || request.headers.has('range')) return
  if (request.mode === 'navigate') return event.respondWith(page(event))
  if (/^\/(_nuxt|_fonts|images)\//.test(pathname)) return event.respondWith(file(event))
  // The data of a page, and the search, follow the page.
  if (/_payload\.json$|^\/index\.json$/.test(pathname)) event.respondWith(page(event))
})
