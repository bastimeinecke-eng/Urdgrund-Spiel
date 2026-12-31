// Testmodus für den Entwickler (T-57, 25.12.2026: „Autokampf im Dev-Modus auch auf der Startseite, Testprotokolle automatisch hochladen“).
// Einschalten: auf dem Titel fünfmal auf die Versionszeile tippen oder „#test“ an die Adresse hängen. Gilt nur auf diesem Gerät, Freunde sehen nichts davon.
// Kämpfe: selbst · auto (die KI spielt sichtbar, mit echten Werten) · sofort (Sieg ohne Kampf). Autokämpfe tragen im Logbuch „auto“, damit sie nie als echte Kämpfe zählen.
// Hochladen: als Eintrag (Issue) im privaten Projekt auf GitHub. Der Schlüssel darf nur Einträge schreiben, keinen Code. Er liegt nur auf diesem Gerät
// und gehört nie ins Repo, ins Logbuch oder in den Chat. Abholen: python3 tests/logbuch_holen.py
const DEV_KEY = 'urdgrund_dev_v1', DEV_REPO = 'https://api.github.com/repos/bastimeinecke-eng/Urdgrund/issues', DEV_TITEL = 'Spielprotokoll';
const DEV_SCHLUESSEL_SEITE = 'https://github.com/settings/personal-access-tokens/new?name=Urdgrund-Spielprotokolle&description=Darf+nur+Protokolle+schreiben&target_name=bastimeinecke-eng&expires_in=90&issues=write';
function devLaden() { try { return JSON.parse(localStorage.getItem(DEV_KEY) || '{}') || {}; } catch (e) { return {}; } }
function devSetzen(o) { const d = Object.assign(devLaden(), o); try { localStorage.setItem(DEV_KEY, JSON.stringify(d)); } catch (e) {} return d; }
const devAn = () => { try { return devLaden().an === true || location.hash === '#test'; } catch (e) { return false; } };
const devKampf = () => { if (!devAn()) return 'selbst'; const d = devLaden(); return d.kampf || (location.hash === '#test' ? 'sofort' : 'selbst'); };
const DEV_KAEMPFE = [['selbst', 'Selbst spielen'], ['auto', 'Autokampf'], ['sofort', 'Sofort gewinnen']];

// ---------- Titel ----------
let DEV_TIPPS = 0, DEV_ZEIT = 0;
function devTipp() {
  const t = Date.now(); DEV_TIPPS = t - DEV_ZEIT < 1500 ? DEV_TIPPS + 1 : 1; DEV_ZEIT = t;
  if (DEV_TIPPS >= 5) { DEV_TIPPS = 0; devSetzen({ an: true, geraet: devLaden().geraet || Math.random().toString(36).slice(2, 8) }); showTitle(); openTestmodus(); }
}
const devStand = () => { const d = devLaden(); if (!d.schluessel) return 'Hochladen noch nicht eingerichtet'; if (d.fehler) return d.fehler;
  const offen = logbuchLaden().filter(e => (e.nr || 0) > (d.bis || 0)).length; return offen ? `${offen} Einträge warten` : d.zuletzt ? `alles hochgeladen, ${d.zuletzt}` : 'bereit'; };
function devTitelHTML() { return devAn() ? `<button class="btn dev-knopf" onclick="openTestmodus()"><b>Testmodus</b> <span>Kämpfe: ${DEV_KAEMPFE.find(k => k[0] === devKampf())[1]}</span> <span>${devStand()}</span></button>` : ''; }
function devZeichnen() { const e = document.getElementById('dev'); if (e) e.innerHTML = devTitelHTML(); }
function devKampfSetzen(k) { devSetzen({ an: true, kampf: k }); devZeichnen(); openTestmodus(); }
function openTestmodus() {
  const d = devLaden();
  window._devWeg = () => { devSetzen({ schluessel: undefined, fehler: undefined }); devZeichnen(); openTestmodus(); };
  window._devAus = () => { devSetzen({ an: false, kampf: 'selbst' }); if (location.hash === '#test') history.replaceState(null, '', location.pathname + location.search); closeOverlay('ov-test'); devZeichnen(); };
  window._devPruef = async () => { const f = document.getElementById('dev-schluessel'), s = (f && f.value || '').trim(), m = document.getElementById('dev-meldung'); if (!s) return;
    m.textContent = 'Wird geprüft …'; const fehler = await devPruefen(s); if (fehler) { m.textContent = fehler; return; }
    devSetzen({ schluessel: s, fehler: undefined, geraet: devLaden().geraet || Math.random().toString(36).slice(2, 8) }); devZeichnen(); openTestmodus(); devSenden(true); };
  window._devJetzt = async () => { const m = document.getElementById('dev-stand'); m.textContent = 'Wird hochgeladen …'; await devSenden(true); m.textContent = devStand(); devZeichnen(); };
  overlay('ov-test', 'Testmodus', `<div class="optrow"><span>Kämpfe</span><span class="optbtns">${DEV_KAEMPFE.map(([k, t]) => `<button class="btn small ${devKampf() === k ? 'red' : ''}" onclick="devKampfSetzen('${k}')">${t}</button>`).join('')}</span></div>
    <p class="note">Autokampf: Die KI spielt sichtbar mit echten Werten. Im Kampf kannst du oben jederzeit übernehmen. Diese Kämpfe zählen nicht beim Balancing.</p>
    <h3 style="margin-top:.8em">Protokolle hochladen</h3>
    ${d.schluessel ? `<div class="optrow"><span id="dev-stand" role="status">${devStand()}</span><span class="optbtns"><button class="btn small red" onclick="window._devJetzt()">Jetzt hochladen</button><button class="btn small" onclick="window._devWeg()">Schlüssel löschen</button></span></div><p class="note">Läuft von selbst nach jedem Kampf. Ohne Netz sammelt das Spiel und schickt alles, sobald du es wieder online öffnest.</p>`
      : `<p>1. <a href="${DEV_SCHLUESSEL_SEITE}" target="_blank" rel="noopener">Schlüssel bei GitHub anlegen</a>: bei „Repository access“ <b>Only select repositories → Urdgrund</b> wählen, unten <b>Generate token</b>, kopieren.</p>
      <p><label>2. Hier einfügen: <input id="dev-schluessel" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" style="font:inherit;width:11em;padding:.35em .5em"></label> <button class="btn small red" onclick="window._devPruef()">Prüfen und speichern</button></p>
      <p class="note" id="dev-meldung" role="status">Er darf nur Protokolle schreiben, keinen Code ändern, und bleibt auf diesem Gerät.</p>`}
    ${typeof karma === 'function' && G && G.flags && G.v14 ? `<h3 style="margin-top:.8em">Karma (sieht nur der Testmodus)</h3><p class="note">Wärme ${karma()[0]} · Namen ${karma()[1]} · Bund ${karma()[2]} · Ende heute: ${endeAusTaten()}<br>${tatenListe().map(t => `${t.name.replace(' *', '')}: ${t.wahl}`).join(' · ')}</p>` : ''}
    <p><button class="btn small" onclick="window._devAus()">Testmodus ausschalten</button></p>`, []);
}

// ---------- Kampf ----------
function devKampfBeginn() {   // nach dem ersten Zeichnen eines Kampfes
  const k = devKampf(); if (k === 'selbst' || !C || C.over) return;
  C.auto = true; if (k === 'sofort') return setTimeout(testSieg, 0);
  AUTO = true; SEL = null; autoTick(); renderCombat();
}

// ---------- Hochladen ----------
const devKopf = s => ({ Authorization: 'Bearer ' + s, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' });
async function devPruefen(s) {
  try { const r = await fetch(DEV_REPO + '?per_page=1', { headers: devKopf(s) });
    return r.ok ? '' : r.status === 401 ? 'GitHub kennt diesen Schlüssel nicht. Ist er vollständig kopiert?' : 'Der Schlüssel darf nicht ins Projekt Urdgrund schreiben. Ist das Projekt ausgewählt?'; }
  catch (e) { return 'Kein Netz. Versuch es gleich noch einmal.'; }
}
let DEV_LAEUFT = false, DEV_LETZT = 0;
async function devSenden(sofort) {
  const d = devLaden(); if (!d.schluessel || DEV_LAEUFT || navigator.onLine === false || (!sofort && Date.now() - DEV_LETZT < 60000)) return;
  const neu = logbuchLaden().filter(e => (e.nr || 0) > (d.bis || 0)); if (!neu.length) return;
  DEV_LAEUFT = true; DEV_LETZT = Date.now();
  try {
    const tag = new Date().toISOString().slice(0, 10), post = async (url, o) => { const r = await fetch(url, { method: 'POST', headers: devKopf(d.schluessel), body: JSON.stringify(o) }); if (!r.ok) throw r.status; return r.json(); };
    let nr = d.tag === tag ? d.eintrag : 0;
    if (!nr) { nr = (await post(DEV_REPO, { title: `${DEV_TITEL} ${tag} · Gerät ${d.geraet}`, body: 'Automatisch aus dem Testmodus. Auswerten: `python3 tests/logbuch_holen.py`' })).number; devSetzen({ tag, eintrag: nr }); }
    while (neu.length) {   // GitHub nimmt höchstens 65.536 Zeichen je Kommentar
      const teil = []; let n = 0; while (neu.length && (!teil.length || n + JSON.stringify(neu[0]).length < 55000)) { n += JSON.stringify(neu[0]).length + 1; teil.push(neu.shift()); }
      await post(`${DEV_REPO}/${nr}/comments`, { body: '```json\n' + JSON.stringify({ geraet: d.geraet, eintraege: teil }) + '\n```' });
      devSetzen({ bis: teil[teil.length - 1].nr, fehler: undefined, zuletzt: new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) + ' Uhr' });
    }
  } catch (e) {
    if (e === 401 || e === 403) devSetzen({ fehler: 'Schlüssel abgelaufen oder ohne Rechte' }); else if (e === 404 || e === 410) devSetzen({ eintrag: 0, tag: '' });   // Eintrag gelöscht: beim nächsten Mal neu. Kein Netz: einfach später
  }
  DEV_LAEUFT = false; devZeichnen();
}
setInterval(() => devSenden(), 60000); addEventListener('online', () => devSenden(true));
document.addEventListener('visibilitychange', () => devSenden(true)); setTimeout(() => devSenden(true), 3000);
