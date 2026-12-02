const scope = self.registration.scope;
const cachePrefix = `kz-history-trainer:${scope}:`;
const cacheName = `${cachePrefix}v1`;
const appUrl = new URL('./History_Kazakhstan_Trainer_SRS.html', scope).href;
const indexUrl = new URL('./index.html', scope).href;
const assets = [appUrl, ...['manifest.webmanifest', 'icon-192.png', 'icon-512.png']
  .map(file => new URL(file, scope).href)];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(assets.map(url => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(cachePrefix) && name !== cacheName)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = '';
  const asset = event.request.mode === 'navigate' && [scope, indexUrl].includes(url.href)
    ? appUrl : url.href;
  if (!assets.includes(asset)) return;

  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(asset) || fetch(asset);
  })());
});
