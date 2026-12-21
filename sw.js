// Panell Personal: desa l'app al mòbil perquè s'obri sense cobertura.
const CAU = 'panell-v12';
const FITXERS = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CAU).then(c => c.addAll(FITXERS.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CAU).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Primer la versió nova d'internet; si no hi ha cobertura, la còpia desada.
  e.respondWith(caches.open(CAU).then(c => fetch(e.request.url, { cache: 'no-cache' })
    .then(r => { if (r.ok) c.put(e.request.url.split('?')[0], r.clone()); return r; })
    .catch(() => c.match(e.request, { ignoreSearch: true }))));
});
