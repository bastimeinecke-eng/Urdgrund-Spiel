// Offline spielen: lädt alle Dateien aus offline.json in den Speicher des Browsers. sw.js liefert sie danach auch ohne Netz.
// Die Liste baut werkzeuge/skripte/offline_liste.py beim Veröffentlichen. Lokal (file://) gibt es sie nicht, dann bleibt der Knopf weg.
const OFF = { liste: null, stand: null, lauf: false, text: '' };
const offMoeglich = () => location.protocol.startsWith('http') && 'serviceWorker' in navigator && 'caches' in window;
const offMeta = async (k, v) => { const c = await caches.open('urdgrund-meta'); if (v !== undefined) return c.put(k, new Response(v)); const r = await c.match(k); return r ? r.text() : null; };
// gleiche Prüfsumme wie offline_liste.py: So bleibt nie eine alte Datei gleicher Größe liegen. Ohne crypto (http) gilt die Größe
const offSumme = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-1', await b.arrayBuffer()))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 10);
const offMB = b => Math.max(1, Math.round(b / 1e6)) + ' MB';
async function offPruefen() {
  if (!offMoeglich()) return;
  try { OFF.stand = JSON.parse(await offMeta('liste') || 'null'); } catch (e) {}
  if (OFF.stand) navigator.serviceWorker.register('sw.js').catch(() => {});
  try { const r = await fetch('offline.json?frisch=' + Date.now(), { cache: 'no-store' }); if (r.ok) OFF.liste = await r.json(); } catch (e) {}   // ohne Netz bleibt es beim gespeicherten Stand
  offZeichnen();
}
function offOffen() { const alt = new Map(OFF.stand ? OFF.stand.dateien.map(d => [d[0], d[2]]) : []); return OFF.liste.dateien.filter(d => alt.get(d[0]) !== d[2]); }
// Als App verknüpfen (Entwickler, 25.12.2026: „ein Button für die App, dass ich die gleich verknüpfe“). Android: Chrome fragt direkt. iPhone: Das darf nur der Nutzer selbst, darum die Schritte.
let APP_FRAGE = null;
const offIos = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent));
const offAlsApp = () => matchMedia('(display-mode: standalone)').matches || !!navigator.standalone || (matchMedia('(display-mode: fullscreen)').matches && !document.fullscreenElement);
addEventListener('beforeinstallprompt', e => { e.preventDefault(); APP_FRAGE = e; offZeichnen(); });
addEventListener('appinstalled', () => { APP_FRAGE = null; OFF.app = true; offZeichnen(); toast('Urdgrund liegt jetzt bei deinen Apps. Öffne es von dort.'); });
async function appVerknuepfen() {
  if (APP_FRAGE) { const f = APP_FRAGE; APP_FRAGE = null; f.prompt(); try { await f.userChoice; } catch (e) {} return; }
  openInfo('Als App aufs Handy', offIos()
    ? '<p><b>1.</b> Unten oder oben auf „Teilen“ tippen (Viereck mit Pfeil nach oben). Fehlt es, die Seite zuerst in Safari öffnen.<br><b>2.</b> „Zum Home-Bildschirm“ wählen, dann „Hinzufügen“.<br><b>3.</b> Urdgrund über das neue Symbol öffnen und <b>dort</b> „Offline speichern“ tippen.</p>'
    : '<p><b>1.</b> Oben rechts im Browser auf das Menü ⋮ tippen.<br><b>2.</b> „App installieren“ oder „Zum Startbildschirm“ wählen.<br><b>3.</b> Urdgrund über das neue Symbol öffnen und „Offline speichern“ tippen.</p>', 'Verstanden', () => {});
}
function appKnopf() { return !offMoeglich() || OFF.app || offAlsApp() || !matchMedia('(pointer: coarse)').matches ? '' : '<button class="btn off-k" onclick="appVerknuepfen()">Als App aufs Handy</button> '; }
function offHTML() { return appKnopf() + offStandHTML(); }
function offStandHTML() {
  if (OFF.lauf || OFF.text) return `<span class="off-stand">${OFF.text}</span>`;
  if (OFF.stand && (!OFF.liste || OFF.liste.version === OFF.stand.version)) return '<span class="off-stand">✓ Offline gespeichert. Läuft auch im Flugmodus.</span>';
  if (!OFF.liste) return '';
  const mb = offMB(offOffen().reduce((s, d) => s + d[1], 0));
  return `<button class="btn off-k" onclick="offFragen()">${OFF.stand ? `Neue Version laden (${mb})` : `Offline speichern (${mb})`}</button>`;
}
function offZeichnen() { const e = document.getElementById('offline'); if (e) e.innerHTML = offHTML(); }
function offFragen() {
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent)), app = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone;
  if (ios && !app && !OFF.stand) return openInfo2('Zuerst auf den Home-Bildschirm', '<p>Auf iPhone und iPad hat das Spiel auf dem Home-Bildschirm einen <b>eigenen Speicher</b>. Darum in dieser Reihenfolge:</p><p><b>1.</b> In Safari auf „Teilen“ tippen, dann „Zum Home-Bildschirm“.<br><b>2.</b> Das Spiel von dort öffnen.<br><b>3.</b> Dort „Offline speichern“ tippen.</p>', 'Trotzdem hier speichern', offLaden, 'Verstanden');
  offLaden();
}
async function offLaden() {
  if (OFF.lauf) return; OFF.lauf = true; OFF.text = 'Wird vorbereitet …'; offZeichnen();
  let wach = null; try { wach = await navigator.wakeLock.request('screen'); } catch (e) {}   // Bildschirm bleibt an, sonst bricht das Laden ab
  try {
    try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (e) {}
    const L = OFF.liste, name = 'urdgrund-' + L.version, neu = await caches.open(name), altName = await offMeta('aktiv');
    const alt = altName && altName !== name ? await caches.open(altName) : null, hashAlt = new Map(OFF.stand ? OFF.stand.dateien.map(d => [d[0], d[2]]) : []);
    let ab = false; const ges = L.dateien.reduce((s, d) => s + d[1], 0); let fertig = 0, k = 0;
    const url = p => new URL(p, location.href.replace(/[^/]*([?#].*)?$/, '')).href;
    const eine = async ([p, gr, h]) => {
      const u = url(p); let da = await neu.match(u);
      if (!da && alt && hashAlt.get(p) === h) { da = await alt.match(u); if (da) await neu.put(u, da); }
      if (!da) for (let v = 0; ; v++) { try {
        const r = await fetch(`${u}?frisch=${h}`, { cache: 'no-store' }), b = await r.blob();
        if (!r.ok || b.size !== gr || (crypto.subtle && await offSumme(b) !== h)) throw new Error(p);   // halbe Datei oder Anmeldeseite eines WLANs
        await neu.put(u, new Response(b, { headers: { 'Content-Type': r.headers.get('Content-Type') || '' } })); break;
      } catch (e) { if (ab) return; if (v >= 3) { ab = true; throw e; } await new Promise(z => setTimeout(z, 800 * (v + 1))); } }
      if (ab) return; fertig += gr; const pz = Math.floor(fertig / ges * 100); if (OFF.text !== (OFF.text = `Speichert … ${pz} % von ${offMB(ges)}. Bitte offen lassen.`)) offZeichnen();
    };
    await Promise.all(Array.from({ length: 6 }, async () => { while (!ab && k < L.dateien.length) await eine(L.dateien[k++]); }));
    // Schriften sind schön, aber nicht nötig
    try { for (const s of [...document.styleSheets].flatMap(x => { try { return [...x.cssRules].filter(r => r.type === 3 && /fonts\.googleapis/.test(r.href)).map(r => r.href); } catch (e) { return []; } })) { const r = await fetch(s), t = await r.clone().text(); await neu.put(s, r); for (const f of new Set(t.match(/https:\/\/fonts\.gstatic[^)]+/g) || [])) await neu.put(f, await fetch(f)); } } catch (e) {}
    await navigator.serviceWorker.register('sw.js'); const reg = await navigator.serviceWorker.ready;
    await offMeta('aktiv', name); await offMeta('liste', JSON.stringify(L)); if (reg.active) reg.active.postMessage('neu');
    for (const n of await caches.keys()) if (/^urdgrund-\d/.test(n) && n !== name) await caches.delete(n);
    const update = !!OFF.stand; OFF.stand = L; OFF.text = '';
    if (update) { if (!G) return location.reload(); toast('Neue Version gespeichert. Sie gilt, sobald du das Spiel neu öffnest.'); }
  } catch (e) { OFF.text = ''; if (/quota/i.test(e.name + e.message) && OFF.liste) caches.delete('urdgrund-' + OFF.liste.version);   // Reste nicht liegen lassen
    toast(/quota/i.test(e.name + e.message) ? 'Auf dem Handy ist zu wenig Platz frei.' : 'Das Laden wurde unterbrochen. Tippe noch einmal, es geht dort weiter.'); }
  finally { OFF.lauf = false; try { if (wach) wach.release(); } catch (e) {} offZeichnen(); }
}
