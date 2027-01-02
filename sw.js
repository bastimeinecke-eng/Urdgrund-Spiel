// Offline spielen (Entwickler, 24.12.2026: „ich fliege morgen 10 Stunden“). Greift nur, wenn jemand „Offline speichern“ getippt hat und alles vollständig liegt.
// Mit Netz gewinnt immer der neue Stand, ohne Netz die Kopie (02.01.2027: Der Entwickler sah mit Netz noch 1.3 vom Flug an Weihnachten).
// Beim Öffnen holt der Helfer offline.json und vergleicht die Prüfsummen: Gleiche Dateien kommen aus der Kopie, geänderte aus dem Netz.
// Cache-Ablage „urdgrund-meta“: „aktiv“ und „liste“ = die Kopie (geschrieben von js/engine/offline.js), „netz“ = der Stand im Netz beim letzten Öffnen.
let aktiv, geaendert;
const meta = async k => { const r = await (await caches.open('urdgrund-meta')).match(k); return r ? r.text() : null; };
const holeAktiv = async () => aktiv !== undefined ? aktiv : aktiv = await meta('aktiv');
const tabelle = t => { try { return new Map(JSON.parse(t).dateien.map(d => [d[0], d[2]])); } catch (e) { return null; } };
// Welche Dateien sind im Netz anders als in der Kopie? Leer = Kopie gilt ganz
async function holeGeaendert() {
  if (geaendert) return geaendert; const hier = tabelle(await meta('liste')), netz = tabelle(await meta('netz')), S = new Set();
  if (hier && netz) for (const [p, h] of netz) if (hier.get(p) !== h) S.add(p);
  return geaendert = S;
}
async function netzFragen() {
  const c = await caches.open('urdgrund-meta'), aus = new AbortController(), t = setTimeout(() => aus.abort(), 4000); geaendert = undefined;
  try { const r = await fetch(new URL('offline.json?frisch=' + Date.now(), self.registration.scope), { cache: 'no-store', signal: aus.signal }), x = r.ok ? await r.text() : ''; if (!tabelle(x)) throw 0; await c.put('netz', new Response(x)); }
  catch (e) { await c.delete('netz'); }   // kein Netz: die Kopie gilt ganz, nichts wird gemischt
  finally { clearTimeout(t); }
}
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('message', e => { if (e.data === 'neu') aktiv = geaendert = undefined; });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || /[?&]frisch=/.test(e.request.url)) return;   // frisch = Nachladen und Versionsprüfung, immer aus dem Netz
  e.respondWith((async () => {
    const name = await holeAktiv(); if (!name) return fetch(e.request);
    const u = new URL(e.request.url), s = new URL(self.registration.scope), innen = u.origin === s.origin && u.pathname.startsWith(s.pathname), pfad = innen ? decodeURIComponent(u.pathname.slice(s.pathname.length)) || 'index.html' : '';
    if (e.request.mode === 'navigate' && pfad === 'index.html') await netzFragen();
    if (pfad && (await holeGeaendert()).has(pfad)) { try { const r = await fetch(e.request, { cache: 'no-cache' }); if (r.ok) return r; } catch (x) {} }
    const c = await caches.open(name); let r = await c.match(e.request, { ignoreSearch: !/fonts\.g/.test(e.request.url) });
    if (!r && e.request.mode === 'navigate' && pfad === 'index.html') r = await c.match(new URL('index.html', s).href);
    return r || fetch(e.request);
  })());
});
