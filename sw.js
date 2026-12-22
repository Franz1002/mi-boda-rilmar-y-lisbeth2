const PREFIX = 'boda-rilmar-lisbeth-';   // en la copia: un prefijo distinto
const CACHE = PREFIX + 'v4';             // súbelo a v3, v4… cuando publiques cambios
const ASSETS = [
  './', './index.html', './css/style.css', './js/main.js', './manifest.json',
  './img/portada-fondo.jpg', './img/foto3.jpeg', './img/salon.jpg',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.allSettled(ASSETS.map((a) => c.add(a))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((k) => (k.startsWith(PREFIX) && k !== CACHE) || k === 'boda-v1')
          .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET') return;
  if (request.headers.has('range')) return;            // audio/video: lo maneja el navegador

  const url = new URL(request.url);
  if (url.origin !== location.origin) return;           // Google, fuentes, CDN: sin tocar
  if (url.pathname.endsWith('.mp3')) return;

  const isCode = request.mode === 'navigate' || /\.(html|css|js|json)$/.test(url.pathname);

  if (isCode) {
    // Código: primero la red (siempre ves la última versión); sin internet, la copia guardada
    e.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(request, copy));
          }
          return res;
        })
        .catch(() => caches.match(request).then((r) => r || caches.match('./index.html')))
    );
    return;
  }

  // Imágenes: primero la copia guardada
  e.respondWith(
    caches.match(request).then((cached) => cached || fetch(request).then((res) => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(request, copy));
      }
      return res;
    }))
  );
});