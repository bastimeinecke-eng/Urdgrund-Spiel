// Tester-Modus (T-40, Entwickler, 24.12.2026: „In Zukunft würde ich die Ergebnisse der Tester direkt bekommen“).
// Schreibt mehr ins Lauf-Logbuch (Tipps, Lesezeit, Karten, LP) und schickt es an die Google-Tabelle des Entwicklers,
// aber nur, wenn der Spieler zugestimmt hat. Keine Namen, nur ein selbst gewähltes Kürzel. Anleitung: docs/tester_tabelle.md
let TEST_ZIEL = '';   // Adresse des Apps Scripts (https://script.google.com/macros/s/…/exec). Leer = es wird nichts gefragt und nichts gesendet.
const TEST_KEY = 'urdgrund_tester_v1';
function testerLaden() { try { return JSON.parse(localStorage.getItem(TEST_KEY) || '{}') || {}; } catch (e) { return {}; } }
function testerSichern(t) { try { localStorage.setItem(TEST_KEY, JSON.stringify(t)); } catch (e) {} return t; }
function testerAn() { return !!TEST_ZIEL && testerLaden().ok === true; }

// Einmal fragen, vor dem ersten Start. Danach nie wieder, änderbar in den Einstellungen.
function testerFrage(weiter) {
  const t = testerLaden();
  if (!TEST_ZIEL || t.ok === true || t.ok === false) return weiter();
  const zu = ok => { const f = document.getElementById('tester-kuerzel'); testerSichern({ ok, kuerzel: ((f && f.value) || '').trim().slice(0, 12), geraet: Math.random().toString(36).slice(2, 10), bis: 0 }); closeOverlay('ov-tester'); weiter(); };
  overlay('ov-tester', 'Hilfst du beim Testen?', `<p>Das Spiel ist noch nicht fertig. Darf es dem Entwickler schicken, <b>wie du spielst</b>: Kämpfe, Karten, Entscheidungen und wie lange du auf einer Seite bist?</p>
    <p class="note">Kein Name, nur eine Zufallsnummer und dein Kürzel. Du kannst es jederzeit in den Einstellungen abschalten.</p>
    <p><label>Dein Kürzel, wenn du magst: <input id="tester-kuerzel" maxlength="12" autocomplete="off" style="font:inherit;width:9em;padding:.3em .5em"></label></p>`,
    [{ text: 'Nein, danke', action: () => zu(false) }, { text: 'Ja, gern', red: true, action: () => zu(true) }], true);
}
function testerUmschalten() { const t = testerLaden(); testerSichern(Object.assign(t, { ok: t.ok !== true, geraet: t.geraet || Math.random().toString(36).slice(2, 10), bis: t.bis || 0 })); if (typeof openHandbuch === 'function') openHandbuch('optionen'); }
function testerHTML() { if (!TEST_ZIEL) return ''; const an = testerAn(); return `<div class="optrow"><span>Testdaten an den Entwickler schicken</span><span class="optbtns"><button class="btn small ${an ? 'red' : ''}" onclick="testerUmschalten()">${an ? 'An' : 'Aus'}</button></span></div>`; }

// ---------- Mitschreiben ----------
// Jeder Tipp außerhalb des Kampfes: wo, was, wie lange die Seite stand und wie viel Text darauf war. Daraus sieht man, was überlesen wird.
let TIPP_SEIT = Date.now(), TIPP_SEITE = '';
function seiteJetzt() {
  const s = document.getElementById('stage'); if (!s) return null;
  const ov = [...s.querySelectorAll('.overlay')].pop(), feld = ov || document.getElementById('coach') || s.querySelector('.scene-panel') || s.querySelector('#cinetext, .cine, .title-box');
  const text = feld ? (feld.innerText || '').replace(/\s+/g, ' ').trim() : '';
  return { wo: ov ? ov.id : document.getElementById('coach') ? 'tutorial' : (typeof G !== 'undefined' && G && G.scene) || 'titel', zeichen: text.length, anfang: text.slice(0, 40) };
}
setInterval(() => { try { const p = seiteJetzt(), k = p && p.wo + '|' + p.anfang + '|' + p.zeichen; if (k && k !== TIPP_SEITE) { TIPP_SEITE = k; TIPP_SEIT = Date.now(); } } catch (e) {} }, 250);
document.addEventListener('click', e => { try {
  if (typeof G === 'undefined' || !G || (typeof C !== 'undefined' && C && !C.over && !document.querySelector('.overlay'))) return;
  const b = e.target.closest && e.target.closest('button, .pin, .choice, .pick'), p = seiteJetzt(); if (!p || p.wo === 'ov-tester') return;
  logbuch('tipp', { wo: p.wo, auf: b ? (b.innerText || b.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 50) : 'daneben', sek: Math.round((Date.now() - TIPP_SEIT) / 100) / 10, zeichen: p.zeichen });
} catch (x) {} }, true);
// Neue Karten und was ins Gepäck wandert, mit Fundort
{ const g0 = gainCard; gainCard = function (id, up, o) { const r = g0.apply(this, arguments); logbuch('karte', { id, wie: 'neu', wo: (o && (o.where || o.chronik)) || (G && G.scene) }); return r; };
  const a0 = aufSchlitten; aufSchlitten = function (i) { const c = G.deck[i], r = a0.apply(this, arguments); if (c) logbuch('karte', { id: c.id, wie: 'gepaeck', wo: G.scene }); return r; }; }

// ---------- Senden ----------
let SENDET = false;
function testerSenden(beimGehen) {
  try {
    if (!testerAn() || SENDET) return;
    const t = testerLaden(), neu = logbuchLaden().filter(e => (e.nr || 0) > (t.bis || 0)).slice(0, 300); if (!neu.length) return;
    const bis = neu[neu.length - 1].nr, body = JSON.stringify({ geraet: t.geraet, kuerzel: t.kuerzel || '', eintraege: neu }), ok = () => { SENDET = false; testerSichern(Object.assign(testerLaden(), { bis })); };
    if (beimGehen && navigator.sendBeacon) { if (navigator.sendBeacon(TEST_ZIEL, new Blob([body], { type: 'text/plain' }))) ok(); return; }
    SENDET = true;
    fetch(TEST_ZIEL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body }).then(ok).catch(() => { SENDET = false; });   // kein Netz: beim nächsten Mal
  } catch (e) { SENDET = false; }
}
setInterval(testerSenden, 60000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') testerSenden(true); });

// ---------- Fragen am Ende von Akt I oder eines Laufs: nur tippen, nichts schreiben ----------
const TEST_FRAGEN = [
  ['ziel', 'Wohin seid ihr unterwegs?', ['Zum Stumpf des Weltenbaums', 'Zu den Nornen am See', 'Nach Hause', 'Weiß ich nicht']],
  ['warum', 'Warum ist Kari so wichtig?', ['Der Keim ist in ihm', 'Er ist der stärkste Krieger', 'Er führt den Rat', 'Weiß ich nicht']],
  ['wer', 'Wer jagt euch?', ['Die Riesen', 'Hrimnir und seine Leute', 'Loki', 'Weiß ich nicht']],
  ['schwer', 'Wie waren die Kämpfe?', ['Zu leicht', 'Genau richtig', 'Zu schwer', 'Immer gleich']],
  ['weiter', 'Würdest du weiterspielen?', ['Ja, sofort', 'Vielleicht', 'Eher nicht']]];
function testerFragen(anlass, weiter) {
  if (!testerAn() || (G.flags || {})['tf_' + anlass]) return weiter();
  G.flags['tf_' + anlass] = true; const aus = {}; let i = 0;
  const fertig = () => { closeOverlay('ov-tester'); logbuch('fragen', { anlass, antworten: aus }); testerSenden(); weiter(); };
  const zeig = () => { if (i >= TEST_FRAGEN.length) return fertig(); const [k, f, a] = TEST_FRAGEN[i];
    overlay('ov-tester', `Kurze Frage ${i + 1} von ${TEST_FRAGEN.length}`, `<p style="font-size:1.25em">${f}</p>`, a.map(t => ({ text: t, action: () => { aus[k] = t; i++; zeig(); } })).concat([{ text: 'Überspringen', action: fertig }]), true); };
  zeig();
}
