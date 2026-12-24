/* Solo borra caches de su propio ambiente: QA y produccion comparten dominio.
   MichiFit v3.6 (prod) · service worker: funciona sin internet.
   v3.6: solo cambia la version del cache (recuperacion del hombro, todo en index.html).
   v3.5.1: solo cambia la version del cache (correcciones en index.html: cuerpo y colores de Progreso).
   v3.5: cache nuevo con fuentes Oswald/Inter, figura del cuerpo (cuerpo/) e ilustraciones (ej/).
   v3.4: solo cambia la version del cache (los cambios estan en index.html).
   v3.3: index.html se pide siempre sin cache (cache: 'no-store') para recibir versiones nuevas al instante. */
var VERSION = 'michifit-prod-v3-6-2026-12-24';
var BASE = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'fonts/inter-latin-400-normal.woff2', 'fonts/inter-latin-500-normal.woff2', 'fonts/inter-latin-600-normal.woff2', 'fonts/inter-latin-700-normal.woff2', 'fonts/inter-latin-800-normal.woff2', 'fonts/oswald-latin-500-normal.woff2', 'fonts/oswald-latin-600-normal.woff2', 'fonts/oswald-latin-700-normal.woff2', 'cuerpo/espalda.webp', 'cuerpo/espalda_mapa.png', 'cuerpo/frente.webp', 'cuerpo/frente_mapa.png', 'ej/0018.webp', 'ej/0025.webp', 'ej/0029.webp', 'ej/0032.webp', 'ej/0042.webp', 'ej/0043.webp', 'ej/0047.webp', 'ej/0048.webp', 'ej/0054.webp', 'ej/0055.webp', 'ej/0056.webp', 'ej/0061.webp', 'ej/0062.webp', 'ej/0066.webp', 'ej/0078.webp', 'ej/0081.webp', 'ej/0084.webp', 'ej/0087.webp', 'ej/0096.webp', 'ej/0097.webp', 'ej/0103.webp', 'ej/0109.webp', 'ej/0112.webp', 'ej/0113.webp', 'ej/0115.webp', 'ej/0117.webp', 'ej/0118.webp', 'ej/0119.webp', 'ej/0120.webp', 'ej/0121.webp', 'ej/0123.webp', 'ej/0124.webp', 'ej/0126.webp', 'ej/0127.webp', 'ej/0128.webp', 'ej/0130.webp', 'ej/0135.webp', 'ej/0137.webp', 'ej/0142.webp', 'ej/0152.webp', 'ej/0156.webp', 'ej/0157.webp', 'ej/0158.webp', 'ej/0171.webp', 'ej/0174.webp', 'ej/0178.webp', 'ej/0183.webp', 'ej/0192.webp', 'ej/0205.webp', 'ej/0210.webp', 'ej/0212.webp', 'ej/0214.webp', 'ej/0216.webp', 'ej/0223.webp', 'ej/0226.webp', 'ej/0227.webp', 'ej/0247.webp', 'ej/0257.webp', 'ej/0272.webp', 'ej/0273.webp', 'ej/0276.webp', 'ej/0279.webp', 'ej/0287.webp', 'ej/0288.webp', 'ej/0292.webp', 'ej/0293.webp'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(BASE); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION && k.indexOf('michifit-') === 0 && k.indexOf('michifit-qa-') !== 0; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  // Paginas: primero internet SIN cache (version nueva al instante); si no hay internet, la copia guardada
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req.url, { cache: 'no-store', credentials: 'same-origin' }).then(function (res) {
      if (res && res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put('index.html', copy); }); }
      return res;
    }).catch(function () { return caches.match('index.html'); }));
    return;
  }
  // Resto (iconos, fuentes): primero la copia guardada
  e.respondWith(caches.match(req).then(function (hit) {
    return hit || fetch(req).then(function (res) {
      if (res && (res.ok || res.type === 'opaque')) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); }
      return res;
    });
  }));
});
