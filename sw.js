// Permet à l'appli de fonctionner sans connexion.
// Réseau d'abord (pour recevoir les mises à jour), copie locale si le réseau échoue ou tarde.
const CACHE = "troismots";
const FICHIERS = ["./", "index.html", "mots.js", "manifest.webmanifest", "icone-192.png", "icone-512.png", "icone-apple.png"];

self.addEventListener("install", e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, {cache: "reload"})))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const reseau = fetch(u.href, {cache: "no-cache"}).then(async r => { if (r.ok) await c.put(u.origin + u.pathname, r.clone()); return r; });
    reseau.catch(() => {});
    e.waitUntil(reseau.catch(() => {}));
    const local = await c.match(u.origin + u.pathname);
    if (!local) return reseau;
    const delai = new Promise(ok => setTimeout(() => ok(local), 3000));
    return Promise.race([reseau.then(r => r.ok ? r : local).catch(() => local), delai]);
  })());
});
