// Service Worker: Snookpad offline verfügbar machen
// Diese Datei wird beim Bauen erzeugt (Version und Dateiliste trägt build.py ein).
const VERSION = "0.36.1";
const APP = "snookpad-" + VERSION, EXTRA = "snookpad-extra";
const FILES = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "app.css",
  "app.js",
  "bilder/favicon.png",
  "bilder/icon-180.png",
  "bilder/icon-192.png",
  "bilder/icon-512.png",
  "bilder/icon-maskable-512.png",
  "bilder/logo.jpg"
];

// Installieren: alle Dateien der App vorab speichern
self.addEventListener("install", (e) => {
  // cache: "reload" holt die Dateien frisch vom Server, nicht aus dem Browser-Zwischenspeicher
  e.waitUntil(caches.open(APP).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});
// Aktivieren: Speicher älterer Versionen löschen
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith("snookpad-") && k !== APP && k !== EXTRA).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Laden: App-Dateien sofort aus dem Speicher, alles andere aus dem Netz
// Nachgeladene Bibliotheken (z. B. für Diagramme) werden gemerkt und gehen danach auch offline.
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  if (req.headers.has("Authorization") || new URL(req.url).pathname.startsWith("/api/")) return;   // Daten vom Snookpad-Server nie zwischenspeichern
  const url = new URL(req.url), own = url.origin === location.origin;
  if (own) {
    e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit
      || fetch(req).catch(() => req.mode === "navigate" ? caches.match("./index.html") : Response.error())));
    return;
  }
  e.respondWith(fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(EXTRA).then((c) => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req).then((hit) => hit || Response.error())));
});
