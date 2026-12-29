const PRE = 'leitor-notas-', C = PRE + 'c499258d66', M = PRE + 'motor-b5f3aab0ca';
const ARQ = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];
const PESADOS = ['./motor/x-pdf.txt', './motor/x-pdfw.txt', './motor/x-ocrw.txt', './motor/x-core.txt', './motor/x-por.txt', './motor/x-jspdf.txt'];
/* a tela fica pronta primeiro; as partes pesadas só baixam de novo quando mudam */
async function motor() { const c = await caches.open(M); for (const u of PESADOS) if (!await c.match(u)) await c.add(new Request(u, { cache: 'reload' })); }
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(ARQ.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith(PRE) && x !== C && x !== M).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'motor') e.waitUntil(motor().then(() => e.source?.postMessage('pronto')).catch(() => {})); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const pes = e.request.url.includes('/motor/'), c = await caches.open(pes ? M : C), g = await c.match(e.request, { ignoreSearch: true });
    if (g) return g;
    const r = await fetch(e.request);
    if (r.ok) { if (pes) e.waitUntil(c.put(e.request, r.clone())); else e.waitUntil(c.addAll(ARQ).catch(() => {})); }
    return r;
  })());
});
