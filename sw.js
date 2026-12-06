// Offline cache for Medical Math Prep. VERSION changes whenever any file changes, which replaces the old cache.
const VERSION = '41f9e6263687';
const CACHE = 'medical-math-' + VERSION;
const FILES = [
  './',
  "apple-touch-icon.png",
  "css/styles.css",
  "icon-192.png",
  "icon-512.png",
  "index.html",
  "js/app.js",
  "js/core.js",
  "js/data/abbreviations.js",
  "js/data/lessons.js",
  "js/data/vocab.js",
  "js/store.js",
  "js/topics/cases.js",
  "js/topics/dosage.js",
  "js/topics/drills.js",
  "js/topics/essentials.js",
  "js/topics/extras.js",
  "js/topics/measurement.js",
  "js/topics/solutions.js",
  "manifest.webmanifest",
];
self.addEventListener('install', (e) => {
  // cache: 'reload' skips the browser's HTTP cache, so a new version never stores old copies of files
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('medical-math-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then((c) =>
    c.match(req, { ignoreSearch: true }).then((hit) => {
      const net = fetch(req).then((res) => {
        if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone());
        return res;
      }).catch(() => hit || (req.mode === 'navigate' ? c.match('./') : Response.error()));
      return hit || net;
    })
  ));
});
