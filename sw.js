// Panell Personal: desa l'app al mòbil perquè s'obri sense cobertura.
const CAU = 'panell-v1';
const FITXERS = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CAU).then(c => c.addAll(FITXERS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CAU).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Es mostra de seguida la còpia desada i s'actualitza per darrere.
  e.respondWith(caches.open(CAU).then(c => c.match(e.request, { ignoreSearch: true }).then(desat => {
    const xarxa = fetch(e.request).then(r => { if (r.ok) c.put(e.request.url.split('?')[0], r.clone()); return r; }).catch(() => desat);
    return desat || xarxa;
  })));
});
