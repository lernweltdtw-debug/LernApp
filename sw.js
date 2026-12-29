// Offline-Speicher der DTW Lernapp. Neue Version = neuer Programm-Speicher (Version kommt aus META.version über ?v=…).
// Programm: Speicher zuerst, alle Dateien einer Version gemeinsam. Fragen: Netz zuerst (höchstens 3 s), sonst Speicher.
// Bilder: eigener Speicher, der Updates übersteht; sofort aus dem Speicher, im Hintergrund aufgefrischt.
const V = (new URL(self.location).searchParams.get("v") || "1") + "c";
const CACHE = "dtw-pt-" + V, BILDER = "dtw-bilder";
const SHELL = ["./", "index.html", "app.css", "app.js", "kern.js", "rechnen.js", "pakete.js", "fragen.js", "config.js", "online.js", "dtw-logo.jpg", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "impressum.html", "datenschutz.html", "fonts/Inter-400.woff2", "fonts/Inter-700.woff2"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    // Schon geladene Bilder aus dem Speicher der alten Version übernehmen, dann alte Versionen löschen
    const neu = await caches.open(BILDER);
    for (const k of await caches.keys()) {
      if (k.startsWith("dtw-pt-") && k !== CACHE) { const alt = await caches.open(k); for (const q of await alt.keys()) if (/\/(img|vendor)\//.test(new URL(q.url).pathname) && !(await neu.match(q))) { const m = await alt.match(q); if (m) await neu.put(q, m); } await caches.delete(k); }
      else if (k.startsWith("dtw-lernapp-")) await caches.delete(k);
    }
    await self.clients.claim();
  })());
});
const lege = async (name, req, res) => { if (res.ok) { try { await (await caches.open(name)).put(req, res.clone()); } catch (e) {} } return res; };
const programm = async (req) => { const c = await caches.open(CACHE); return (await c.match(req, { ignoreSearch: true })) || (req.mode === "navigate" && (await c.match("index.html"))) || null; };
async function fragen(req) {
  const alt = await programm(req), netz = fetch(req).then((r) => lege(CACHE, req, r)); if (!alt) return netz;
  netz.catch(() => {}); return Promise.race([netz.then((r) => (r.ok ? r : alt)), new Promise((ok) => setTimeout(() => ok(alt), 3000))]).catch(() => alt);
}
async function bild(e) {
  const c = await caches.open(BILDER), m = await c.match(e.request), netz = () => fetch(e.request).then((r) => lege(BILDER, e.request, r));
  if (!m) return netz(); if (/\/img\//.test(e.request.url)) e.waitUntil(netz().catch(() => {})); return m;
}
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url), p = url.pathname;
  if (e.request.method !== "GET" || url.origin !== location.origin || p.includes("/beta/") !== new URL(self.registration.scope).pathname.includes("/beta/")) return;
  if (p.endsWith("/fragen.js") || p.endsWith("/pakete.js")) return e.respondWith(fragen(e.request));
  if (/\/(img|vendor)\//.test(p)) return e.respondWith(bild(e));
  // Eigene Seiten (Spiel, Impressum …) nicht durch die Startseite ersetzen
  const start = p === new URL("./", self.location).pathname || p.endsWith("/index.html") && !p.includes("/pause/");
  e.respondWith((async () => {
    const c = await caches.open(CACHE), m = await c.match(e.request, { ignoreSearch: true }); if (m) return m;
    try { const r = await fetch(e.request); return p.includes("/pause/") ? lege(CACHE, e.request, r) : r; } catch (x) { const s = start && (await c.match("index.html")); if (s) return s; throw x; }
  })());
});
