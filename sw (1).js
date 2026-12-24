// Keeps a copy of the app on the phone so it opens offline. Your posts are not stored here.
const CACHE = 'daybook-app';
const FILES = ['index.html', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const scope = self.registration.scope;
  if (e.request.method !== 'GET' || !e.request.url.startsWith(scope)) return;
  const name = e.request.mode === 'navigate' ? 'index.html' : e.request.url.slice(scope.length).split(/[?#]/)[0];
  if (!FILES.includes(name)) return;
  // Open instantly from the saved copy and fetch any new version for next time.
  const fresh = caches.open(CACHE).then(c => fetch(scope + name, { cache: 'no-cache' }).then(async r => { if (r.ok) await c.put(scope + name, r.clone()); return r; }));
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(scope + name)).then(hit => hit || fresh));
});
