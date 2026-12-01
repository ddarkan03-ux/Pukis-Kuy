/* Service worker Kue Pukis Kuy — supaya aplikasi bisa dipasang & jalan offline.
   Setiap kali mengubah file aplikasi, naikkan nomor versi di bawah ini. */
const CACHE = 'pukiskuy-v12-report-discount-and-void-fix';
const ASSETS = ['./', './index.html', './style.css', './app.js', './manifest.json',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) {
    // font Google: ambil dari cache dulu
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => {
      const cp = res.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); return res;
    }).catch(() => r)));
    return;
  }
  // file aplikasi: coba internet dulu (supaya update masuk), kalau offline pakai cache
  e.respondWith(fetch(e.request).then(res => {
    const cp = res.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); return res;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});
