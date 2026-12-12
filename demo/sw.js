// Service worker della demo: l'app funziona anche senza rete.
// Cambia VERSIONE a ogni aggiornamento dei file, così i telefoni scaricano la nuova copia.
const VERSIONE = "demo-0.17.0";
const FILE = ["./", "index.html", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSIONE).then(c => c.addAll(FILE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(n => n !== VERSIONE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  // Pagina: prima la rete (per avere l'ultima versione), se manca la rete la copia salvata.
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request)
      .then(r => { const c = r.clone(); caches.open(VERSIONE).then(x => x.put("index.html", c)); return r; })
      .catch(() => caches.match("index.html")));
    return;
  }
  // Icone, manifest e caratteri: prima la copia salvata.
  const font = url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  if (url.origin === location.origin || font) {
    e.respondWith(caches.match(e.request).then(m => m || fetch(e.request).then(r => {
      if (r.ok || r.type === "opaque") { const c = r.clone(); caches.open(VERSIONE).then(x => x.put(e.request, c)); }
      return r;
    })));
  }
});
