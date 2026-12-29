const PRE = 'leitor-notas-', C = PRE + '9788fe395a';
const ARQ = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(ARQ.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
// Apaga só versões antigas deste app: outros apps no mesmo endereço ficam intactos.
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith(PRE) && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(C), g = await c.match(e.request, { ignoreSearch: true });
    if (g) return g;
    const r = await fetch(e.request);
    if (r.ok) e.waitUntil(c.addAll(ARQ).catch(() => {}));
    return r;
  })());
});
