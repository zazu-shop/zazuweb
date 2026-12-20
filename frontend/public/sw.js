// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\public\sw.js
const CACHE_NAME = "zazu-cache-v2";
const SHELL = ["/", "/manifest.json", "/favicon.png", "/pwa-icon-192.png", "/pwa-icon-512.png", "/pwa-maskable-192.png", "/pwa-maskable-512.png", "/apple-touch-icon.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((nombres) =>
      Promise.all(nombres.filter((n) => n !== CACHE_NAME).map((n) => caches.delete(n)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // Nunca interceptar llamadas a Supabase ni a otros orígenes: siempre
  // deben ir a la red para tener datos frescos (productos, pedidos, etc.)
  if (url.origin !== self.location.origin) return;
  if (event.request.method !== "GET") return;

  event.respondWith(
    fetch(event.request)
      .then((respuesta) => {
        const copia = respuesta.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copia));
        return respuesta;
      })
      .catch(() =>
        caches.match(event.request).then((cacheada) => cacheada || caches.match("/"))
      )
  );
});