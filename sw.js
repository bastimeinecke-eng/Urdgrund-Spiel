// Offline spielen (Entwickler, 24.12.2026: „ich fliege morgen 10 Stunden“). Greift nur, wenn jemand „Offline speichern“ getippt hat und alles vollständig liegt.
// Welche Kopie gilt, steht in der Cache-Ablage „urdgrund-meta“ unter „aktiv“ (geschrieben von js/engine/offline.js).
let aktiv;
const holeAktiv = async () => { if (aktiv !== undefined) return aktiv; const r = await (await caches.open('urdgrund-meta')).match('aktiv'); return aktiv = r ? await r.text() : null; };
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('message', e => { if (e.data === 'neu') aktiv = undefined; });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || /[?&]frisch=/.test(e.request.url)) return;   // frisch = Nachladen und Versionsprüfung, immer aus dem Netz
  e.respondWith((async () => {
    const name = await holeAktiv(); if (!name) return fetch(e.request);
    const c = await caches.open(name); let r = await c.match(e.request, { ignoreSearch: !/fonts\.g/.test(e.request.url) });
    if (!r && e.request.mode === 'navigate') { const u = new URL(e.request.url), s = new URL(self.registration.scope); if (u.pathname === s.pathname) r = await c.match(new URL('index.html', s).href); }
    return r || fetch(e.request);
  })());
});
