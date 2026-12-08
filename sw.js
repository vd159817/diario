// Service worker del Diario.
// Estrategia: primero internet (así siempre ves la última versión) y,
// si no hay conexión, usa la copia guardada. Ya no hace falta subir VERSION
// en cada cambio; solo cámbiala si quieres limpiar el caché viejo.
var VERSION = 'diario-v2';
var ARCHIVOS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(ARCHIVOS); }));
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== VERSION; })
                             .map(function (k) { return caches.delete(k); }));
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then(function (resp) {
      // Guarda copia fresca para cuando no haya internet
      if (resp && resp.ok && resp.type === 'basic') {
        var copia = resp.clone();
        caches.open(VERSION).then(function (c) { c.put(e.request, copia); });
      }
      return resp;
    }).catch(function () {
      return caches.match(e.request).then(function (r) {
        return r || caches.match('./index.html');
      });
    })
  );
});
