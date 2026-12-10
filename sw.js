// Service Worker: Snookpad offline verfügbar machen
// Diese Datei wird beim Bauen erzeugt (Version und Dateiliste trägt build.py ein).
const VERSION = "0.29.2";
const APP = "snookpad-" + VERSION, EXTRA = "snookpad-extra";
const FILES = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "bilder/favicon.png",
  "bilder/icon-180.png",
  "bilder/icon-192.png",
  "bilder/icon-512.png",
  "bilder/icon-maskable-512.png",
  "bilder/logo.jpg",
  "css/01-grundlayout.css",
  "css/02-oberflaeche.css",
  "css/03-uebersicht.css",
  "css/04-noten.css",
  "css/05-netzplan.css",
  "css/06-schnellsuche.css",
  "css/07-darstellung.css",
  "css/08-handy.css",
  "js/01-grundlagen.js",
  "js/02-einstellungen-speichern.js",
  "js/03-zeichnen.js",
  "js/04-seiten.js",
  "js/05-text.js",
  "js/06-radierer-loeschen.js",
  "js/07-sticker-diagramme.js",
  "js/08-farben.js",
  "js/09-autokorrektur.js",
  "js/10-tastenkuerzel.js",
  "js/11-einstellungsseite.js",
  "js/12-uebersicht.js",
  "js/13-noten.js",
  "js/14-uebersicht-widgets.js",
  "js/15-netzplan.js",
  "js/16-schnellsuche.js",
  "js/17-einfuegen.js",
  "js/18-papierkorb.js",
  "js/19-export.js",
  "js/20-import.js",
  "js/21-schreibflaeche.js",
  "js/22-eingabe.js",
  "js/23-startseite.js",
  "js/24-schreibansicht.js",
  "js/25-start.js"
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
